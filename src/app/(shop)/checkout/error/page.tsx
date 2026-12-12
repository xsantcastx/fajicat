import { ButtonAnchor, ButtonLink } from "@/components/ui";
import { CloseIcon, WhatsAppIcon } from "@/components/brand/icons";

export const metadata = { title: "Pago no completado | Fajicat", robots: { index: false, follow: false } };

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";

export default function ErrorPage() {
  return (
    <section className="mx-auto max-w-2xl px-5 py-16 text-center sm:py-24">
      <div
        aria-hidden="true"
        className="mx-auto flex h-16 w-16 animate-fade-in items-center justify-center rounded-full bg-red-50 text-red-600"
      >
        <CloseIcon className="h-8 w-8" />
      </div>
      <h1 className="mt-6 animate-fade-up text-2xl font-bold text-ink [animation-delay:80ms] sm:text-3xl">
        El pago no se completó
      </h1>
      <p className="mt-3 animate-fade-up text-ink/70 [animation-delay:140ms]">
        No te preocupes, no se realizó ningún cobro. Puedes intentarlo de nuevo o
        pedir por WhatsApp.
      </p>
      <div className="mt-8 flex animate-fade-up flex-col items-stretch justify-center gap-3 [animation-delay:200ms] sm:flex-row sm:items-center">
        <ButtonLink href="/carrito" size="lg">
          Volver al carrito
        </ButtonLink>
        <ButtonAnchor
          variant="secondary"
          size="lg"
          href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent("¡Hola Fajicat! Mi pago no se completó y quiero hacer mi pedido")}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Pedir por WhatsApp
        </ButtonAnchor>
      </div>
    </section>
  );
}
