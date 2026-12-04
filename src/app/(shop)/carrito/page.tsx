"use client";

import { useEffect, useState } from "react";
import { useCart, cartTotal } from "@/lib/cart";
import { formatCOP } from "@/lib/format";
import { shippingFor } from "@/lib/shipping";
import { sendOrderEmail } from "@/lib/emailjs";
import { Button, ButtonAnchor, ButtonLink } from "@/components/ui";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";

export default function CarritoPage() {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return <div className="mx-auto max-w-3xl px-5 py-12" />;
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-ink">Tu carrito está vacío</h1>
        <p className="mt-2 text-ink/60">Agrega una faja para tu mascota.</p>
        <ButtonLink href="/productos" size="lg" className="mt-6">
          Ver productos
        </ButtonLink>
      </section>
    );
  }

  const subtotal = cartTotal(items);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;
  const lines = items
    .map(
      (i) =>
        `• ${i.quantity} × ${i.productName} talla ${i.size} — ${formatCOP(
          i.unitPrice * i.quantity,
        )}`,
    )
    .join("\n");
  const waText = `¡Hola Fajicat! Quiero hacer este pedido 🐾\n\n${lines}\n\nSubtotal: ${formatCOP(
    subtotal,
  )}\nEnvío: ${shipping === 0 ? "Gratis" : formatCOP(shipping)}\nTotal: ${formatCOP(
    total,
  )}`;
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText)}`;
  const onlineEnabled = Boolean(process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY);

  function notifyWhatsApp() {
    sendOrderEmail({
      customer: "Cliente (WhatsApp)",
      phone: "",
      channel: "WhatsApp",
      order: `${lines}\nSubtotal: ${formatCOP(subtotal)}\nEnvío: ${
        shipping === 0 ? "Gratis" : formatCOP(shipping)
      }\nTotal: ${formatCOP(total)}`,
    });
  }

  return (
    // pb-36 leaves room for the sticky checkout bar on phones
    <section className="mx-auto max-w-3xl px-5 py-8 pb-36 sm:py-12 sm:pb-12">
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">Tu carrito</h1>

      <ul className="mt-6 divide-y divide-ink/10">
        {items.map((i) => (
          <li
            key={i.variantId}
            className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-4"
          >
            <div className="min-w-0 flex-1">
              <p className="break-words font-semibold text-ink">{i.productName}</p>
              <p className="text-sm text-ink/60">
                Talla {i.size} · {formatCOP(i.unitPrice)}
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-center rounded-xl border border-ink/15">
                <button
                  type="button"
                  onClick={() => setQty(i.variantId, i.quantity - 1)}
                  className="h-11 w-11 text-lg"
                  aria-label="Restar"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-semibold">
                  {i.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQty(i.variantId, i.quantity + 1)}
                  className="h-11 w-11 text-lg"
                  aria-label="Sumar"
                >
                  +
                </button>
              </div>
              <div className="font-semibold text-ink sm:w-24 sm:text-right">
                {formatCOP(i.unitPrice * i.quantity)}
              </div>
              <button
                type="button"
                onClick={() => remove(i.variantId)}
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink/50 transition hover:text-red-500"
                aria-label="Quitar"
              >
                ✕
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6 border-t border-ink/10 pt-6">
        <div className="ml-auto max-w-xs space-y-1 text-sm">
          <div className="flex justify-between text-ink/70">
            <span>Subtotal</span>
            <span>{formatCOP(subtotal)}</span>
          </div>
          <div className="flex justify-between text-ink/70">
            <span>Envío</span>
            <span>{shipping === 0 ? "Gratis" : formatCOP(shipping)}</span>
          </div>
          <div className="flex justify-between border-t border-ink/10 pt-2 text-lg font-bold text-ink">
            <span>Total</span>
            <span>{formatCOP(total)}</span>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={clear} className="mt-3">
          Vaciar carrito
        </Button>
      </div>

      <div className="mt-6 space-y-3">
        {onlineEnabled && (
          <div className="hidden sm:block">
            <ButtonLink href="/checkout" size="lg" className="w-full">
              Pagar en línea (tarjeta / PSE)
            </ButtonLink>
          </div>
        )}
        <ButtonAnchor
          variant="success"
          size="lg"
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          onClick={notifyWhatsApp}
          className="w-full"
        >
          Finalizar pedido por WhatsApp
        </ButtonAnchor>
        {!onlineEnabled && (
          <p className="text-center text-sm text-ink/55">
            El pago en línea (MercadoPago) estará disponible pronto.
          </p>
        )}
      </div>

      {/* Sticky total + primary CTA on phones */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/95 px-4 pt-3 pb-safe shadow-float backdrop-blur sm:hidden">
        <div className="mb-2 flex items-center justify-between text-base font-bold text-ink">
          <span>Total</span>
          <span>{formatCOP(total)}</span>
        </div>
        {onlineEnabled ? (
          <ButtonLink href="/checkout" size="lg" className="w-full">
            Pagar en línea (tarjeta / PSE)
          </ButtonLink>
        ) : (
          <ButtonAnchor
            variant="success"
            size="lg"
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={notifyWhatsApp}
            className="w-full"
          >
            Finalizar pedido por WhatsApp
          </ButtonAnchor>
        )}
      </div>
    </section>
  );
}
