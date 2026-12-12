import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, InstagramIcon, MailIcon, WhatsAppIcon } from "@/components/brand/icons";
import { PageIntro } from "@/components/storefront/PageIntro";
import { INTERACTIVE_CARD, cn } from "@/components/ui";

export const metadata: Metadata = {
  title: "Contacto | Fajicat Medellín, Colombia",
  description:
    "Escríbenos por WhatsApp, Instagram o correo. Te asesoramos con la talla de la faja postquirúrgica de tu gato o perro. Medellín, envíos a toda Colombia.",
  alternates: { canonical: "/contacto" },
};

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";

const CARD =
  "group flex min-h-16 items-center gap-4 rounded-2xl border px-5 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/40 focus-visible:ring-offset-2";
const QUICK: [string, string, string][] = [
  ["/faq", "Preguntas frecuentes", "Tallas, cuidados, pagos"],
  ["/legal/envios-devoluciones", "Envíos y cambios", "Tiempos de entrega y cambio de talla"],
  ["/productos", "Ver las fajas", "Precios y guía de tallas"],
];

export default function ContactoPage() {
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    "¡Hola Fajicat!",
  )}`;

  return (
    <>
      <PageIntro
        eyebrow="Contacto"
        title="Hablemos de"
        accent="tu mascota"
        description="¿Dudas con la talla, el envío o tu pedido? Escríbenos y te respondemos con gusto."
      />
      <section className="mx-auto max-w-2xl px-5 pb-16 sm:px-6 sm:pb-24">
      <div className="space-y-4">
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            CARD,
            INTERACTIVE_CARD,
            "animate-fade-up border-transparent bg-brand-green text-white shadow-sm [animation-delay:120ms] hover:bg-brand-green-dark active:bg-brand-green-dark",
          )}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20">
            <WhatsAppIcon className="h-6 w-6" />
          </span>
          <span className="min-w-0">
            <span className="block font-semibold">Escríbenos por WhatsApp</span>
            <span className="block text-sm text-white/85">314 560 2688 · Respuesta personal</span>
          </span>
        </a>
        <a
          href="mailto:mariana.rtp@gmail.com"
          className={cn(
            CARD,
            INTERACTIVE_CARD,
            "animate-fade-up border-ink/10 bg-white text-ink [animation-delay:180ms] hover:border-brand-orange active:border-brand-orange",
          )}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-orange/10 text-brand-orange">
            <MailIcon className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block font-semibold">Correo</span>
            <span className="block break-words text-sm text-ink/65">mariana.rtp@gmail.com</span>
          </span>
        </a>
        <a
          href="https://instagram.com/faji_cat"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            CARD,
            INTERACTIVE_CARD,
            "animate-fade-up border-ink/10 bg-white text-ink [animation-delay:240ms] hover:border-brand-orange active:border-brand-orange",
          )}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-orange/10 text-brand-orange">
            <InstagramIcon className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block font-semibold">Instagram</span>
            <span className="block break-words text-sm text-ink/65">@faji_cat en Instagram</span>
          </span>
        </a>
      </div>

      <h2 className="mt-12 text-lg font-bold text-ink">Quizás ya tenemos la respuesta</h2>
      <ul className="mt-3 divide-y divide-ink/5 overflow-hidden rounded-2xl border border-ink/10 bg-white">
        {QUICK.map(([href, label, hint]) => (
          <li key={href}>
            <Link href={href} className="flex min-h-14 items-center justify-between gap-4 px-5 py-3 transition hover:bg-cream">
              <span>
                <span className="block font-medium text-ink">{label}</span>
                <span className="block text-sm text-ink/55">{hint}</span>
              </span>
              <ArrowRightIcon className="h-5 w-5 shrink-0 text-ink/35" />
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-sm text-ink/55">Hechas en Medellín, Antioquia. Enviamos a toda Colombia.</p>
      </section>
    </>
  );
}
