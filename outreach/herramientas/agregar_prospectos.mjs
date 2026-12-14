// Agrega prospectos nuevos a la tabla `prospects` (admin → Prospectos).
//
//   node --env-file=.env.local outreach/herramientas/agregar_prospectos.mjs --listar
//   node --env-file=.env.local outreach/herramientas/agregar_prospectos.mjs nuevos.json
//   node --env-file=.env.local outreach/herramientas/agregar_prospectos.mjs nuevos.json --guardar
//
// Sin --guardar solo revisa. Nunca modifica ni borra filas: solo inserta
// números que no están. Antes de aceptar un negocio descarga su página y
// comprueba que el celular aparece publicado en ella.
//
// nuevos.json: [{ "name", "kind", "city", "whatsapp", "source_url", "personal_line" }]
import { lookup } from "node:dns/promises";
import { readFileSync } from "node:fs";
import { BlockList, isIPv6 } from "node:net";
import { createClient } from "@supabase/supabase-js";

const MAX_POR_DIA = 10;
const TIPOS = ["clinica", "tienda", "peluqueria", "otro"];

const args = process.argv.slice(2);
const archivo = args.find((a) => !a.startsWith("--"));
const guardar = args.includes("--guardar");

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
if (!url || !key) salir("Faltan las variables de Supabase: usa --env-file=.env.local desde la raíz del proyecto.");
if (!archivo && !args.includes("--listar")) salir("Indica un archivo .json o usa --listar.");

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

function salir(mensaje) {
  console.error(mensaje);
  process.exit(1);
}

function celular(valor) {
  let d = String(valor ?? "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("57")) d = d.slice(2);
  return /^3\d{9}$/.test(d) ? d : null;
}

const plano = (s) =>
  String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const corto = (v, max) => {
  const s = String(v ?? "").trim();
  return s && s.length <= max ? s : null;
};

const privadas = new BlockList();
for (const [red, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.168.0.0", 16]])
  privadas.addSubnet(red, bits, "ipv4");
for (const [red, bits] of [["::", 127], ["fc00::", 7], ["fe80::", 10]]) privadas.addSubnet(red, bits, "ipv6");

const sitio = (u) => new URL(u).hostname.toLowerCase().replace(/^www\./, "");
// En estas webs cada negocio es una ruta, no un dominio.
const COMPARTIDOS = /(^|\.)(instagram|facebook|linktr|tiktok)\.(com|ee)$/;
const huella = (u) => {
  try {
    const host = sitio(u);
    return COMPARTIDOS.test(host) ? `${host}${new URL(u).pathname.replace(/\/+$/, "").toLowerCase()}` : host;
  } catch {
    return null;
  }
};

/** Por qué una dirección no sirve como prueba, o null. */
async function paginaNoValida(pagina, cel) {
  if (!/^https?:$/.test(new URL(pagina).protocol)) return "la página no es web";
  const host = sitio(pagina);
  if (/(^|\.)(wa\.me|wa\.link|whatsapp\.com)$/.test(host)) return "un enlace de WhatsApp no prueba que el negocio publique el número";
  // Muchas páginas repiten su propia dirección: el número «aparecería» siempre.
  if (decodeURIComponent(pagina).replace(/\D/g, "").includes(cel)) return "la dirección de la página contiene el número";
  const ips = await lookup(host, { all: true });
  if (ips.some(({ address }) => privadas.check(address, isIPv6(address) ? "ipv6" : "ipv4"))) return "la página está en una red privada";
  return null;
}

/** null si la página publica el celular, con cualquier separación entre dígitos. */
async function motivoNoPublicado(pagina, cel) {
  let actual = pagina;
  for (let saltos = 0; saltos < 6; saltos++) {
    const pega = await paginaNoValida(actual, cel);
    if (pega) return pega;
    const r = await fetch(actual, {
      redirect: "manual",
      signal: AbortSignal.timeout(20_000),
      headers: { "user-agent": "Mozilla/5.0 (compatible; verificacion-contacto)" },
    });
    const destino = r.status >= 300 && r.status < 400 && r.headers.get("location");
    if (destino) {
      actual = new URL(destino, actual).href;
      continue;
    }
    if (!r.ok) return `la página respondió ${r.status}`;
    const html = (await r.text()).replace(/&nbsp;|&#160;|%20/g, " ");
    const numero = new RegExp(`(?<!\\d)(?:57[\\s().+-]*)?${[...cel].join("[\\s().-]*")}(?!\\d)`);
    return numero.test(html) ? null : "el número no aparece en la página";
  }
  return "demasiadas redirecciones";
}

// Por tramos: la API devuelve como mucho 1000 filas por consulta.
const filas = [];
for (let desde = 0; ; desde += 1000) {
  const { data, error } = await db
    .from("prospects")
    .select("name, whatsapp, city, status, source_url, created_at")
    .order("id")
    .range(desde, desde + 999);
  if (error) salir(`No se pudo leer la tabla prospects: ${error.message}`);
  filas.push(...data);
  if (data.length < 1000) break;
}
filas.sort((a, b) => a.name.localeCompare(b.name, "es"));

if (!archivo) {
  console.log(`${filas.length} prospectos guardados`);
  for (const f of filas) console.log([f.name, f.whatsapp, f.city, f.status, f.source_url].map((v) => v ?? "").join(" | "));
  process.exit(0);
}

const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());
const inicio = Date.parse(`${hoy}T00:00:00-05:00`);
const cupo = MAX_POR_DIA - filas.filter((f) => Date.parse(f.created_at) >= inicio).length;

const lista = JSON.parse(readFileSync(archivo, "utf8"));
if (!Array.isArray(lista)) salir("El archivo debe contener una lista.");

const numeros = new Set(filas.map((f) => f.whatsapp));
const nombres = new Set(filas.map((f) => plano(f.name)));
const sitios = new Set(filas.map((f) => huella(f.source_url)).filter(Boolean));
const aceptados = [];

for (const p of lista) {
  const nombre = corto(p.name, 120);
  const cel = celular(p.whatsapp);
  const rechazo = async () => {
    if (!nombre) return "falta el nombre o es muy largo";
    if (!TIPOS.includes(p.kind)) return "tipo no válido";
    if (!cel) return "no es un celular colombiano";
    if (numeros.has(cel)) return "el número ya está en la lista";
    if (nombres.has(plano(nombre))) return "el negocio ya está en la lista";
    if (!/^https?:\/\//i.test(p.source_url ?? "") || p.source_url.length > 300) return "falta la página de origen";
    if (sitios.has(huella(p.source_url))) return "ya hay un negocio con esa página web";
    if (p.personal_line && !corto(p.personal_line, 200)) return "el dato personal es muy largo";
    if (aceptados.length >= cupo) return `cupo del día completo (${MAX_POR_DIA})`;
    try {
      return await motivoNoPublicado(p.source_url, cel);
    } catch (e) {
      return `no se pudo comprobar la página (${e.message})`;
    }
  };
  const motivo = await rechazo();
  console.log(`${motivo ? "NO" : "SÍ"}  ${nombre ?? "(sin nombre)"}${motivo ? `: ${motivo}` : ""}`);
  if (motivo) continue;
  numeros.add(cel);
  nombres.add(plano(nombre));
  sitios.add(huella(p.source_url));
  aceptados.push({
    name: nombre,
    kind: p.kind,
    city: corto(p.city, 80),
    whatsapp: cel,
    source_url: p.source_url,
    personal_line: corto(p.personal_line, 200),
  });
}

if (!guardar) {
  console.log(`Revisión: ${aceptados.length} de ${lista.length} se pueden agregar. No se guardó nada.`);
} else if (aceptados.length === 0) {
  console.log("Nada que agregar.");
} else {
  const { data, error: fallo } = await db
    .from("prospects")
    .upsert(aceptados, { onConflict: "whatsapp", ignoreDuplicates: true })
    .select("name");
  if (fallo) salir(`No se guardó: ${fallo.message}`);
  console.log(`Agregados ${data.length}: ${data.map((d) => d.name).join(", ")}`);
}
