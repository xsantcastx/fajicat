"""Prepara los mensajes de WhatsApp para los prospectos con celular.

Lee seguimiento/Prospectos_Fajicat.xlsx, completa la hoja «WhatsApp manual»
(columnas Mensaje y Enlace) y genera seguimiento/whatsapp_envios.html, una
página para abrir en el celular: cada tarjeta abre el chat con el mensaje ya
escrito. Nadie envía nada desde aquí: lo envía la persona desde su WhatsApp.

Necesita openpyxl:  python outreach/herramientas/whatsapp.py
"""
import copy
import json
import pathlib
import re
import urllib.parse

import openpyxl
from openpyxl.styles import Alignment

BASE = pathlib.Path(__file__).resolve().parent.parent
XLSX = BASE / "seguimiento" / "Prospectos_Fajicat.xlsx"
OUT = BASE / "seguimiento" / "whatsapp_envios.html"
# Carga inicial para la tabla `prospects` del admin (/admin/prospectos).
SEED = BASE / "seguimiento" / "prospects_seed.sql"
TIPO_ADMIN = {"clinica": "clinica", "otro": "otro"}

# Estados de «Prospectos» que pasan a WhatsApp. Los «Enviado» esperan su
# seguimiento por correo; no se les escribe por dos canales a la vez.
ESTADOS = {"Verificado - En cola", "Listo - No enviado", "Rebote"}

# Dato comprobado en la web del negocio el 12/12/2026. Sin dato comprobado, el
# mensaje va sin frase personal: no se afirma nada que no se haya visto.
DATOS = {
    "Cisvet": "hacen procedimientos quirúrgicos avanzados y tienen hospitalización las 24 horas",
    "Punto Vet": "son clínica 24 horas en Medellín, con cirugía y hospitalización",
    "Clínica Veterinaria Sevilla": "son especialistas en cirugía y anestesia, con hospitalización",
    "Caninos y Felinos Poblado": "atienden las 24 horas y tienen hospitalización",
    "Anilab": "hacen cirugía veterinaria y tienen petshop",
    "Vital Veterinarios Especialistas": "hacen cirugía programada y de emergencia, con hospitalización",
}
# Su página no mostró el celular al comprobarlo el 12/12/2026.
SIN_CONFIRMAR = {
    "MeVet Clínica de Especialidades", "Maxpuppies", "Centro Veterinario Envigado", "Clínica Veterinaria Sabaneta",
}
NOMBRES = {
    "Cisvet Clínica Veterinaria": "Cisvet",
    "Anilab Clínica Veterinaria": "Anilab",
    "Vida Animal Clínica Veterinaria": "Vida Animal",
}
COMO_TIENDA = {"La Tienda del Peluquero Canino"}

CUERPO = {
    "clinica": (
        "Hacemos fajas postquirúrgicas para gatos y perros: protegen la herida sin el estrés del cono. "
        "¿Con quién puedo hablar en {negocio} para enviarles los precios para clínicas? "
        "Hay descuento de bienvenida en el primer pedido. Pueden vernos en https://fajicat.com/veterinarias"
    ),
    "tienda": (
        "Hacemos fajas postquirúrgicas para gatos y perros, lavables y en tallas XS a XL: "
        "la alternativa al cono que piden los tutores después de una cirugía. "
        "¿Con quién puedo hablar en {negocio} para enviarles los precios por volumen? "
        "Hay descuento de bienvenida en el primer pedido. Pueden vernos en https://fajicat.com/productos"
    ),
    "otro": (
        "Hacemos fajas postquirúrgicas para gatos y perros: protegen la herida después de una esterilización "
        "sin el estrés del cono. ¿Con quién puedo hablar en {negocio} para enviarles los precios por volumen? "
        "Hay descuento de bienvenida en el primer pedido. Pueden vernos en https://fajicat.com/veterinarias"
    ),
}
FIRMAS = {
    "Mariana": "Soy Mariana Restrepo, médica veterinaria y fundadora de Fajicat, en Medellín.",
    "Alejandra": "Soy Alejandra Ospina, socia fundadora de Fajicat, en Medellín.",
}


def nombre_corto(n):
    n = NOMBRES.get(n, n)
    n = re.sub(r"\s*\(.*?\)", "", n)
    return re.sub(r"\s+S\.A\.S\.?$", "", n).strip()


def celular(texto):
    """Devuelve el celular colombiano (10 dígitos, empieza por 3) o None."""
    for parte in re.split(r"/", texto or ""):
        d = re.sub(r"\D", "", parte)
        if d.startswith("57") and len(d) == 12:
            d = d[2:]
        if len(d) == 10 and d.startswith("3"):
            return d
    return None


def clase(tipo, negocio):
    if negocio in COMO_TIENDA or tipo in ("Tienda de mascotas", "Peluquería / guardería"):
        return "tienda"
    return "clinica" if tipo == "Clínica veterinaria" else "otro"


def partes(negocio, tipo):
    dato = DATOS.get(negocio)
    medio = f" Vi en su página que {dato}." if dato else ""
    return medio, CUERPO[clase(tipo, negocio)].format(negocio=negocio)


def mensaje(negocio, tipo, quien="Mariana"):
    medio, cuerpo = partes(negocio, tipo)
    return f"Hola, ¿cómo están? {FIRMAS[quien]}{medio} {cuerpo}"


def enlace(cel, texto):
    return f"https://wa.me/57{cel}?text={urllib.parse.quote(texto)}"


def main():
    wb = openpyxl.load_workbook(XLSX)
    ws, wm = wb["Prospectos"], wb["WhatsApp manual"]
    H = {c.value: i + 1 for i, c in enumerate(ws[1])}
    M = {c.value: i + 1 for i, c in enumerate(wm[1])}
    for col in ("Mensaje", "Enlace"):
        if col not in M:
            M[col] = wm.max_column + 1
            wm.cell(1, M[col]).value = col
            wm.cell(1, M[col]).font = copy.copy(wm.cell(1, 1).font)
            wm.cell(1, M[col]).fill = copy.copy(wm.cell(1, 1).fill)
    wm.column_dimensions[wm.cell(1, M["Mensaje"]).column_letter].width = 70
    wm.column_dimensions[wm.cell(1, M["Enlace"]).column_letter].width = 22

    ya = {nombre_corto(wm.cell(r, M["Negocio"]).value or "") for r in range(2, wm.max_row + 1)}
    sin_celular = []
    for r in range(2, ws.max_row + 1):
        if ws.cell(r, H["Estado"]).value not in ESTADOS:
            continue
        neg = nombre_corto(ws.cell(r, H["Negocio"]).value)
        cel = celular(ws.cell(r, H["WhatsApp / teléfono"]).value)
        if not cel:
            sin_celular.append(neg)
            continue
        if neg in ya:
            continue
        ya.add(neg)
        n = wm.max_row + 1
        wm.cell(n, M["Negocio"]).value = neg
        wm.cell(n, M["Tipo"]).value = ws.cell(r, H["Tipo"]).value
        wm.cell(n, M["Municipio"]).value = ws.cell(r, H["Municipio"]).value
        wm.cell(n, M["WhatsApp"]).value = f"+57 {cel[:3]} {cel[3:6]} {cel[6:]}"
        wm.cell(n, M["Fuente (URL)"]).value = ws.cell(r, H["Web"]).value or ws.cell(r, H["Fuente del email (URL)"]).value
        wm.cell(n, M["Estado"]).value = "Pendiente"
        wm.cell(n, M["Notas"]).value = (
            f"Viene de Prospectos ({ws.cell(r, H['ID']).value}, {ws.cell(r, H['Estado']).value}). "
            "Número visto por el agente de búsqueda el 12/12/2026; no recomprobado."
        )

    tarjetas = []
    for r in range(2, wm.max_row + 1):
        neg = nombre_corto(wm.cell(r, M["Negocio"]).value or "")
        cel = celular(wm.cell(r, M["WhatsApp"]).value)
        if not neg or not cel:
            continue
        tipo = wm.cell(r, M["Tipo"]).value
        texto = mensaje(neg, tipo)
        wm.cell(r, M["Mensaje"]).value = texto
        c = wm.cell(r, M["Enlace"])
        c.value, c.hyperlink, c.style = "Abrir en WhatsApp", enlace(cel, texto), "Hyperlink"
        for col in M.values():
            wm.cell(r, col).alignment = Alignment(wrap_text=True, vertical="top")
        if wm.cell(r, M["Estado"]).value == "Pendiente":
            medio, cuerpo = partes(neg, tipo)
            tarjetas.append({
                "n": neg, "t": tipo, "m": wm.cell(r, M["Municipio"]).value or "",
                "c": cel, "x": medio, "b": cuerpo,
            })
    wb.save(XLSX)
    OUT.write_text(pagina(tarjetas), encoding="utf-8")
    SEED.write_text(semilla(tarjetas, wm, M, ws, H), encoding="utf-8")
    print(f"{len(tarjetas)} mensajes listos -> {OUT.relative_to(BASE.parent)}")
    if sin_celular:
        print("Sin celular (no van por WhatsApp):", ", ".join(sin_celular))


def semilla(tarjetas, wm, M, ws, H):
    """INSERT de los pendientes en `prospects`; no pisa filas que ya existan."""
    fuente = {
        nombre_corto(wm.cell(r, M["Negocio"]).value or ""): wm.cell(r, M["Fuente (URL)"]).value
        for r in range(2, wm.max_row + 1)
    }
    q = lambda v: "null" if not v else "'" + str(v).replace("'", "''") + "'"

    def url(v):
        v = (v or "").strip()
        if re.match(r"^https?://\S+$", v):
            return v
        return "https://" + v if re.match(r"^[\w-]+(\.[\w-]+)+(/\S*)?$", v) else None

    filas = []
    for t in tarjetas:
        cl = clase(t["t"], t["n"])
        tipo = TIPO_ADMIN.get(cl) or ("peluqueria" if t["t"] == "Peluquería / guardería" else "tienda")
        filas.append(
            f"  ({q(t['n'])}, {q(tipo)}, {q(t['m'])}, {q(t['c'])}, {q(url(fuente.get(t['n'])))}, {q(DATOS.get(t['n']))}, "
            f"{q('Número sin confirmar en su página: compruébalo antes de escribir.' if t['n'] in SIN_CONFIRMAR else None)})"
        )
    return (
        "-- Generado por outreach/herramientas/whatsapp.py. Se puede ejecutar más de una vez.\n"
        "insert into public.prospects (name, kind, city, whatsapp, source_url, personal_line, notes) values\n"
        + ",\n".join(filas)
        + "\non conflict (whatsapp) do nothing;\n"
        + ya_escritos(ws, H, q, url)
    )


def ya_escritos(ws, H, q, url):
    """Los que ya recibieron correo entran como «enviado»: así nadie los repite."""
    filas = []
    for r in range(2, ws.max_row + 1):
        cel = celular(ws.cell(r, H["WhatsApp / teléfono"]).value)
        if ws.cell(r, H["Estado"]).value != "Enviado" or not cel:
            continue
        neg = nombre_corto(ws.cell(r, H["Negocio"]).value)
        tipo = {"tienda": "tienda", "clinica": "clinica"}.get(clase(ws.cell(r, H["Tipo"]).value, neg), "otro")
        fecha = ws.cell(r, H["Fecha envío"]).value
        filas.append(
            f"  ({q(neg)}, {q(tipo)}, {q(ws.cell(r, H['Municipio']).value)}, {q(cel)}, "
            f"{q(url(ws.cell(r, H['Web']).value))}, 'enviado', '{fecha:%Y-%m-%d}T12:00:00-05:00', 'correo', "
            f"'Recibió el correo de presentación. Seguimiento previsto: 22/12/2026.')"
        )
    if not filas:
        return ""
    return (
        "\ninsert into public.prospects (name, kind, city, whatsapp, source_url, status, contacted_at, contacted_by, notes) values\n"
        + ",\n".join(filas)
        + "\non conflict (whatsapp) do nothing;\n"
    )


def pagina(tarjetas):
    datos = json.dumps(tarjetas, ensure_ascii=False).replace("</", "<\\/")
    firmas = json.dumps(FIRMAS, ensure_ascii=False)
    return f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Fajicat · Mensajes de WhatsApp</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; background: #fafaf7; color: #333b3b; font: 16px/1.5 Poppins, "Segoe UI", system-ui, sans-serif; }}
  main {{ max-width: 640px; margin: 0 auto; padding: 20px 16px 48px; }}
  h1 {{ font-size: 22px; line-height: 1.25; margin: 0 0 6px; }}
  .sub {{ margin: 0 0 16px; color: #5c6363; font-size: 15px; }}
  .barra {{ position: sticky; top: 0; z-index: 1; background: #fafaf7; padding: 10px 0; border-bottom: 1px solid #ebebe6; margin-bottom: 14px; }}
  .quien {{ display: flex; gap: 8px; }}
  .quien button {{ flex: 1; min-height: 44px; border-radius: 999px; border: 1px solid #d9d9d2; background: #fff; font: inherit; font-weight: 600; color: #333b3b; }}
  .quien button[aria-pressed="true"] {{ background: #333b3b; border-color: #333b3b; color: #fff; }}
  .cuenta {{ margin: 8px 0 0; font-size: 14px; color: #5c6363; }}
  .tarjeta {{ background: #fff; border: 1px solid #ebebe6; border-radius: 16px; padding: 16px; margin-bottom: 12px; }}
  .tarjeta.hecho {{ opacity: .55; }}
  .tarjeta h2 {{ font-size: 17px; line-height: 1.3; margin: 0; overflow-wrap: anywhere; }}
  .meta {{ margin: 2px 0 10px; font-size: 14px; color: #6fa02a; font-weight: 600; }}
  .texto {{ margin: 0 0 12px; font-size: 15px; white-space: pre-wrap; overflow-wrap: anywhere; }}
  .acciones {{ display: flex; flex-wrap: wrap; gap: 8px; }}
  .abrir {{ flex: 1 1 200px; display: flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 18px; border-radius: 999px; background: #ee7f1a; color: #fff; font-weight: 700; text-decoration: none; }}
  .copiar {{ min-height: 48px; padding: 0 18px; border-radius: 999px; border: 1px solid #d9d9d2; background: #fff; font: inherit; font-weight: 600; color: #333b3b; }}
  .listo {{ display: flex; align-items: center; gap: 10px; min-height: 44px; margin-top: 8px; font-size: 15px; }}
  .listo input {{ width: 22px; height: 22px; accent-color: #8dbf3c; }}
  a:focus-visible, button:focus-visible, input:focus-visible {{ outline: 3px solid #333b3b; outline-offset: 2px; }}
</style>
</head>
<body>
<main>
  <h1>Mensajes de WhatsApp</h1>
  <p class="sub">Toca «Abrir en WhatsApp»: el chat se abre con el mensaje escrito y tú lo envías. Máximo 10 al día, con unos minutos entre uno y otro. Si alguien dice que no, no le escribas más.</p>
  <div class="barra">
    <div class="quien" role="group" aria-label="Quién envía">
      <button type="button" data-q="Mariana" aria-pressed="true">Envía Mariana</button>
      <button type="button" data-q="Alejandra" aria-pressed="false">Envía Alejandra</button>
    </div>
    <p class="cuenta" id="cuenta" aria-live="polite"></p>
  </div>
  <div id="lista"></div>
</main>
<script>
const DATOS = {datos};
const FIRMAS = {firmas};
const CLAVE = 'fajicat-wa-enviados';
let quien = 'Mariana';
let hechos = {{}};
try {{ hechos = JSON.parse(localStorage.getItem(CLAVE) || '{{}}'); }} catch (e) {{}}
const texto = d => 'Hola, ¿cómo están? ' + FIRMAS[quien] + d.x + ' ' + d.b;
function pintar() {{
  const lista = document.getElementById('lista');
  lista.textContent = '';
  for (const d of DATOS) {{
    const t = document.createElement('article');
    t.className = 'tarjeta' + (hechos[d.c] ? ' hecho' : '');
    const h = document.createElement('h2'); h.textContent = d.n;
    const m = document.createElement('p'); m.className = 'meta';
    m.textContent = d.t + ' · ' + d.m + ' · ' + d.c.replace(/(\\d{{3}})(\\d{{3}})(\\d{{4}})/, '$1 $2 $3');
    const p = document.createElement('p'); p.className = 'texto'; p.textContent = texto(d);
    const acc = document.createElement('div'); acc.className = 'acciones';
    const a = document.createElement('a'); a.className = 'abrir'; a.target = '_blank'; a.rel = 'noopener';
    a.href = 'https://wa.me/57' + d.c + '?text=' + encodeURIComponent(texto(d));
    a.textContent = 'Abrir en WhatsApp';
    const c = document.createElement('button'); c.type = 'button'; c.className = 'copiar'; c.textContent = 'Copiar';
    c.onclick = async () => {{
      try {{ await navigator.clipboard.writeText(texto(d)); c.textContent = 'Copiado'; }}
      catch (e) {{ c.textContent = 'No se pudo copiar'; }}
      setTimeout(() => {{ c.textContent = 'Copiar'; }}, 1500);
    }};
    acc.append(a, c);
    const l = document.createElement('label'); l.className = 'listo';
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = !!hechos[d.c];
    i.onchange = () => {{
      if (i.checked) hechos[d.c] = new Date().toISOString().slice(0, 10); else delete hechos[d.c];
      try {{ localStorage.setItem(CLAVE, JSON.stringify(hechos)); }} catch (e) {{}}
      t.classList.toggle('hecho', i.checked); contar();
    }};
    l.append(i, document.createTextNode('Ya lo envié'));
    t.append(h, m, p, acc, l);
    lista.append(t);
  }}
  contar();
}}
function contar() {{
  const n = DATOS.filter(d => hechos[d.c]).length;
  document.getElementById('cuenta').textContent = n + ' de ' + DATOS.length + ' enviados';
}}
for (const b of document.querySelectorAll('.quien button')) {{
  b.onclick = () => {{
    quien = b.dataset.q;
    for (const o of document.querySelectorAll('.quien button')) o.setAttribute('aria-pressed', String(o === b));
    pintar();
  }};
}}
pintar();
</script>
</body>
</html>
"""


if __name__ == "__main__":
    main()
