import { ButtonLink } from "@/components/ui";
import { ClearCartOnMount } from "@/components/storefront/ClearCartOnMount";

export const metadata = { title: "Pago pendiente — Fajicat", robots: { index: false, follow: false } };

export default function PendientePage() {
  return (
    <section className="mx-auto max-w-2xl px-5 py-16 text-center sm:py-24">
      <ClearCartOnMount />
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">Tu pago está pendiente</h1>
      <p className="mt-3 text-ink/70">
        Estamos esperando la confirmación del pago. Te avisaremos en cuanto se
        acredite.
      </p>
      <p className="mt-2 font-medium text-ink">
        No vuelvas a pagar: si ya completaste el pago, tu pedido quedará
        registrado automáticamente.
      </p>
      <ButtonLink href="/" size="lg" className="mt-8">
        Volver al inicio
      </ButtonLink>
    </section>
  );
}
