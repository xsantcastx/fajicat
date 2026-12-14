import type { Metadata } from "next";
import { InstagramIcon, MailIcon, WhatsAppIcon } from "@/components/brand/icons";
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

export default function ContactoPage() {
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    "¡Hola Fajicat!",
  )}`;

  return (
    <section className="mx-auto max-w-2xl px-5 py-8 sm:py-12">
      <h1 className="animate-fade-up text-2xl font-bold text-ink sm:text-3xl">Contáctanos</h1>
      <p className="mt-2 animate-fade-up text-ink/70 [animation-delay:60ms]">
        ¿Tienes dudas sobre tallas, envíos o tu pedido? Escríbenos, te
        respondemos con gusto.
      </p>

      <div className="mt-8 space-y-4">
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

      <p className="mt-6 animate-fade-up text-sm text-ink/55 [animation-delay:300ms]">
        Medellín, Antioquia · Colombia
      </p>
    </section>
  );
}
