import { ButtonAnchor } from "@/components/ui";
import { WhatsAppIcon } from "@/components/brand/icons";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";

/** End-of-page nudge: a person answers on WhatsApp. */
export function HelpCta({
  title = "¿Te quedó alguna duda?",
  body = "Escríbenos con la raza, el peso y la cirugía de tu mascota y te ayudamos a elegir la talla.",
  message = "¡Hola Fajicat! Tengo una pregunta sobre la faja.",
}: {
  title?: string;
  body?: string;
  message?: string;
}) {
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
  return (
    <div className="mt-10 flex flex-col gap-4 rounded-3xl bg-ink px-6 py-7 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <div>
        <p className="text-lg font-bold">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-white/70">{body}</p>
      </div>
      <ButtonAnchor
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        variant="inverse"
        size="lg"
        className="shrink-0"
      >
        <WhatsAppIcon className="h-5 w-5 text-[#1faa53]" />
        Escribir por WhatsApp
      </ButtonAnchor>
    </div>
  );
}
