import { ButtonLink } from "@/components/ui";
import { ClearCartOnMount } from "@/components/storefront/ClearCartOnMount";

export const metadata = { title: "¡Gracias por tu compra! — Fajicat" };

export default function ExitoPage() {
  return (
    <section className="mx-auto max-w-2xl px-5 py-16 text-center sm:py-24">
      <ClearCartOnMount />
      <h1 className="text-2xl font-bold sm:text-3xl text-ink">¡Gracias por tu compra! 🐾</h1>
      <p className="mt-3 text-ink/70">
        Recibimos tu pago. Te contactaremos para coordinar el envío de la faja de
        tu mascota.
      </p>
      <ButtonLink href="/productos" size="lg" className="mt-8">
        Seguir comprando
      </ButtonLink>
    </section>
  );
}
