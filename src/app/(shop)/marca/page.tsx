import type { Metadata } from "next";
import { ButtonAnchor } from "@/components/ui";
import { CopyImageButton } from "@/components/storefront/CopyImageButton";

export const metadata: Metadata = {
  title: "Logo y marca | Fajicat",
  description: "Logos de Fajicat en PNG sin fondo, ícono y colores de marca.",
  robots: { index: false, follow: false },
};

const CHECKER =
  "bg-[length:20px_20px] bg-[position:0_0,10px_10px] bg-[image:linear-gradient(45deg,#e8e8e3_25%,transparent_25%,transparent_75%,#e8e8e3_75%),linear-gradient(45deg,#e8e8e3_25%,transparent_25%,transparent_75%,#e8e8e3_75%)]";

const ASSETS = [
  {
    file: "fajicat-logo.png",
    title: "Logo completo",
    note: "Para fondos claros. Sin fondo (PNG transparente).",
    bg: `bg-white ${CHECKER}`,
  },
  {
    file: "fajicat-logo-sin-lema.png",
    title: "Logo sin lema",
    note: "Cuando el espacio es pequeño o el lema no se alcanza a leer.",
    bg: `bg-white ${CHECKER}`,
  },
  {
    file: "fajicat-logo-fondo-oscuro.png",
    title: "Logo para fondo oscuro",
    note: "Contorno y lema en claro, para fotos o fondos oscuros.",
    bg: "bg-[#2b3436]",
  },
  {
    file: "fajicat-icono.png",
    title: "Ícono (gatito)",
    note: "Cuadrado, sin fondo. Para stickers, sellos y esquinas.",
    bg: `bg-white ${CHECKER}`,
  },
  {
    file: "fajicat-icono-fondo.png",
    title: "Foto de perfil",
    note: "Cuadrado con fondo crema. Para WhatsApp, Instagram y Google.",
    bg: "bg-white",
  },
];

const COLORS = [
  { name: "Naranja", hex: "#EE7F1A" },
  { name: "Verde", hex: "#8DBF3C" },
  { name: "Azul", hex: "#6FC5E8" },
  { name: "Café", hex: "#9C6B4C" },
  { name: "Tinta", hex: "#333B3B" },
  { name: "Crema", hex: "#FAFAF7" },
];

export default function MarcaPage() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-8 sm:py-12">
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">Logo y marca</h1>
      <p className="mt-2 text-ink/65">
        Descarga los logos en PNG sin fondo. En el celular también puedes mantener presionada
        la imagen y elegir &quot;Copiar&quot; o &quot;Guardar imagen&quot;.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {ASSETS.map((a) => (
          <div key={a.file} className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
            <div className={`flex aspect-[16/9] items-center justify-center p-6 ${a.bg}`}>
              {/* Plain <img> so long-press → Copy/Save gives the original PNG. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/brand/${a.file}`}
                alt={`Fajicat — ${a.title}`}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <div className="p-4">
              <p className="font-semibold text-ink">{a.title}</p>
              <p className="mt-1 text-sm text-ink/60">{a.note}</p>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <ButtonAnchor href={`/brand/${a.file}`} download={a.file}>
                  Descargar PNG
                </ButtonAnchor>
                <CopyImageButton src={`/brand/${a.file}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-xl font-bold text-ink">Colores</h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {COLORS.map((c) => (
          <li key={c.hex} className="flex items-center gap-3 rounded-xl border border-ink/10 bg-white p-3">
            <span className="h-10 w-10 shrink-0 rounded-lg border border-ink/10" style={{ background: c.hex }} />
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-ink">{c.name}</span>
              <span className="block select-all font-mono text-sm text-ink/60">{c.hex}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
