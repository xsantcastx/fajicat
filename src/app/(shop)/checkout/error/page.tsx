import { ButtonLink } from "@/components/ui";

export const metadata = { title: "Pago no completado — Fajicat", robots: { index: false, follow: false } };

export default function ErrorPage() {
  return (
    <section className="mx-auto max-w-2xl px-5 py-16 text-center sm:py-24">
      <h1 className="text-2xl font-bold sm:text-3xl text-ink">El pago no se completó</h1>
      <p className="mt-3 text-ink/70">
        No te preocupes, no se realizó ningún cobro. Puedes intentarlo de nuevo o
        pedir por WhatsApp.
      </p>
      <ButtonLink href="/carrito" size="lg" className="mt-8">
        Volver al carrito
      </ButtonLink>
    </section>
  );
}
