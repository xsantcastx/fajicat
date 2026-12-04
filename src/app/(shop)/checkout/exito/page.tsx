import { ButtonAnchor, ButtonLink } from "@/components/ui";
import { ClearCartOnMount } from "@/components/storefront/ClearCartOnMount";
import { WhatsAppIcon } from "@/components/brand/icons";

export const metadata = { title: "Tu pedido — Fajicat", robots: { index: false, follow: false } };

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
  const orderCode = /^[0-9a-f-]{8,40}$/i.test(ref) ? ref.slice(0, 8) : null;
  const approved = status === "approved";

  const waText = orderCode
    ? `¡Hola Fajicat! Hice el pedido #${orderCode} y quiero coordinar el envío`
    : "¡Hola Fajicat! Acabo de hacer un pedido y quiero coordinar el envío";
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText)}`;

  return (
    <section className="mx-auto max-w-2xl px-5 py-16 text-center sm:py-24">
      <ClearCartOnMount />
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">
        {approved ? "¡Gracias por tu compra!" : "¡Gracias por tu pedido!"}
      </h1>
      {orderCode && (
        <p className="mt-3 text-lg font-semibold text-brand-orange">
          Pedido #{orderCode}
        </p>
      )}
      <p className="mt-3 text-ink/70">
        {approved
          ? "Recibimos tu pago. Te contactaremos para coordinar el envío de la faja de tu mascota."
          : "Estamos confirmando tu pago. Te avisaremos en cuanto se acredite y coordinaremos el envío."}
      </p>
      <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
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
