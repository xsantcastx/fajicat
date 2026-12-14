import { ButtonLink } from "@/components/ui";
import { ClearCartOnMount } from "@/components/storefront/ClearCartOnMount";
import { ClockIcon } from "@/components/storefront/cart/ClockIcon";

export const metadata = { title: "Pago pendiente | Fajicat", robots: { index: false, follow: false } };

type Params = { [key: string]: string | string[] | undefined };

export default async function PendientePage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const sp = await searchParams;
  // MercadoPago adds the order to the address; a visit by hand has none.
  const fromPayment = Boolean(sp.external_reference ?? sp.payment_id ?? sp.collection_id);
  const ref = Array.isArray(sp.external_reference) ? sp.external_reference[0] : sp.external_reference;
  const orderId = ref && /^[0-9a-f-]{8,40}$/i.test(ref) ? ref : undefined;
  return (
    <section className="mx-auto max-w-2xl px-5 py-16 text-center sm:py-24">
      {fromPayment && <ClearCartOnMount mode="park" orderId={orderId} />}
      <div
        aria-hidden="true"
        className="mx-auto flex h-16 w-16 animate-fade-in items-center justify-center rounded-full bg-brand-orange/10 text-brand-orange"
      >
        <ClockIcon className="h-8 w-8" />
      </div>
      <h1 className="mt-6 animate-fade-up text-2xl font-bold text-ink [animation-delay:80ms] sm:text-3xl">
        Tu pago está pendiente
      </h1>
      <p className="mt-3 animate-fade-up text-ink/70 [animation-delay:140ms]">
        Estamos esperando la confirmación del pago. Te avisaremos en cuanto se
        acredite.
      </p>
      <p className="mx-auto mt-4 max-w-md animate-fade-up rounded-2xl border border-brand-orange/25 bg-brand-orange/5 px-4 py-3 font-medium text-ink [animation-delay:200ms]">
        No vuelvas a pagar: si ya completaste el pago, tu pedido quedará
        registrado automáticamente. Guardamos tu carrito por si el pago no se
        completa.
      </p>
      <div className="animate-fade-up [animation-delay:260ms]">
        <ButtonLink href="/" size="lg" className="mt-8">
          Volver al inicio
        </ButtonLink>
      </div>
    </section>
  );
}
