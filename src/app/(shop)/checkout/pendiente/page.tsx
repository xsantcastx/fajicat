import { ButtonLink } from "@/components/ui";

export const metadata = { title: "Pago pendiente — Fajicat" };

export default function PendientePage() {
  return (
    <section className="mx-auto max-w-2xl px-5 py-16 text-center sm:py-24">
      <h1 className="text-2xl font-bold sm:text-3xl text-ink">Tu pago está pendiente</h1>
      <p className="mt-3 text-ink/70">
        Estamos esperando la confirmación del pago. Te avisaremos en cuanto se
        acredite.
      </p>
      <ButtonLink href="/" size="lg" className="mt-8">
        Volver al inicio
      </ButtonLink>
    </section>
  );
}
