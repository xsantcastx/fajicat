import { ButtonAnchor, ButtonLink } from "@/components/ui";
import { ClearCartOnMount } from "@/components/storefront/ClearCartOnMount";
import { CheckIcon, WhatsAppIcon } from "@/components/brand/icons";
import { ClockIcon } from "@/components/storefront/cart/ClockIcon";

export const metadata = { title: "Tu pedido | Fajicat", robots: { index: false, follow: false } };

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";

type Params = { [key: string]: string | string[] | undefined };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ExitoPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const sp = await searchParams;
  // MercadoPago back_url params: external_reference = our order id.
  const ref = one(sp.external_reference) ?? "";
  const status = one(sp.status) ?? one(sp.collection_status) ?? "";
  const validRef = /^[0-9a-f-]{8,40}$/i.test(ref);
  const orderCode = validRef ? ref.slice(0, 8) : null;
  const approved = status === "approved";

  const waText = orderCode
    ? `¡Hola Fajicat! Hice el pedido #${orderCode} y quiero coordinar el envío`
    : "¡Hola Fajicat! Acabo de hacer un pedido y quiero coordinar el envío";
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText)}`;

  return (
    <section className="mx-auto max-w-2xl px-5 py-16 text-center sm:py-24">
      {/* Opening this page by hand (no order in the address) leaves the cart alone. */}
      {approved ? (
        <ClearCartOnMount />
      ) : validRef ? (
        <ClearCartOnMount mode="park" orderId={ref} />
      ) : null}
      {approved ? (
        <div
          aria-hidden="true"
          className="mx-auto flex h-16 w-16 animate-pop-in items-center justify-center rounded-full bg-brand-green/15 text-brand-green-dark"
        >
          <CheckIcon className="h-8 w-8" strokeWidth={2.5} />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="mx-auto flex h-16 w-16 animate-fade-in items-center justify-center rounded-full bg-brand-orange/10 text-brand-orange"
        >
          <ClockIcon className="h-8 w-8" />
        </div>
      )}
      <h1 className="mt-6 animate-fade-up text-2xl font-bold text-ink [animation-delay:120ms] sm:text-3xl">
        {approved ? "¡Gracias por tu compra!" : "¡Gracias por tu pedido!"}
      </h1>
      {orderCode && (
        <p className="mt-3 animate-fade-up text-lg font-semibold text-brand-orange-dark [animation-delay:180ms]">
          Pedido #{orderCode}
        </p>
      )}
      <p className="mt-3 animate-fade-up text-ink/70 [animation-delay:220ms]">
        {approved
          ? "Recibimos tu pago. Te contactaremos para coordinar el envío de la faja de tu mascota."
          : "Estamos confirmando tu pago. Te avisaremos en cuanto se acredite y coordinaremos el envío."}
      </p>
      <div className="mt-8 flex animate-fade-up flex-col items-stretch justify-center gap-3 [animation-delay:300ms] sm:flex-row sm:items-center">
        <ButtonAnchor
          variant="success"
          size="lg"
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Escribirnos por WhatsApp
        </ButtonAnchor>
        <ButtonLink href="/productos" variant="secondary" size="lg">
          Seguir comprando
        </ButtonLink>
      </div>
    </section>
  );
}
