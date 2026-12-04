import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contacto — Fajicat" };

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";

export default function ContactoPage() {
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    "¡Hola Fajicat! 🐾",
  )}`;

  return (
    <section className="mx-auto max-w-2xl px-5 py-8 sm:py-12">
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">Contáctanos</h1>
      <p className="mt-2 text-ink/70">
        ¿Tienes dudas sobre tallas, envíos o tu pedido? Escríbenos, te
        respondemos con gusto.
      </p>

      <div className="mt-8 space-y-4">
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-2xl bg-brand-green px-5 py-4 text-center font-semibold text-white shadow-sm transition hover:bg-brand-green-dark active:bg-brand-green-dark"
        >
          💬 Escríbenos por WhatsApp · 314 560 2688
        </a>
        <a
          href="mailto:mariana.rtp@gmail.com"
          className="block break-words rounded-2xl border border-ink/10 bg-white px-5 py-4 font-medium text-ink transition hover:border-brand-orange"
        >
          ✉️ mariana.rtp@gmail.com
        </a>
        <a
          href="https://instagram.com/faji_cat"
          target="_blank"
          rel="noopener noreferrer"
          className="block break-words rounded-2xl border border-ink/10 bg-white px-5 py-4 font-medium text-ink transition hover:border-brand-orange"
        >
          📷 @faji_cat en Instagram
        </a>
      </div>

      <p className="mt-6 text-sm text-ink/55">Medellín, Antioquia · Colombia</p>
    </section>
  );
}
