"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import {
  MAX_QTY,
  cartCount,
  cartTotal,
  liveParked,
  maxFor,
  useCart,
  type CartItem,
} from "@/lib/cart";
import { formatCOP } from "@/lib/format";
import { shippingFor } from "@/lib/shipping";
import { sendOrderEmail } from "@/lib/emailjs";
import {
  Button,
  ButtonAnchor,
  ButtonLink,
  StickyBar,
  Stepper,
  cn,
  useHydrated,
} from "@/components/ui";
import { Collapse, EASE_SOFT } from "@/components/motion";
import { TrustBlock } from "./TrustBlock";
import { PageIntro } from "./PageIntro";
import { ProductCard } from "./ProductCard";
import { PopOnChange } from "./cart/PopOnChange";
import type { Product } from "@/lib/types";
import { CloseIcon } from "@/components/brand/icons";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";

const ROW_EXIT = {
  opacity: 0,
  height: 0,
  overflow: "hidden",
  transition: { duration: 0.24, ease: EASE_SOFT },
} as const;

// Reduced motion: the row fades, then its space closes at once.
const ROW_EXIT_REDUCED = {
  opacity: 0,
  height: 0,
  overflow: "hidden",
  transition: { opacity: { duration: 0.15 }, height: { duration: 0, delay: 0.15 } },
} as const;

type Undo = { items: CartItem[]; message: string };

export function CartView({
  onlineEnabled,
  suggestions = [],
}: {
  onlineEnabled: boolean;
  /** Shown when the cart is empty, so the shopper can start again here. */
  suggestions?: Product[];
}) {
  const items = useCart((s) => s.items);
  const add = useCart((s) => s.add);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);
  const parkedState = useCart((s) => s.parked);
  const restoreParked = useCart((s) => s.restoreParked);
  const dropParked = useCart((s) => s.dropParked);
  // Read the clock once: an old parked cart is not worth offering back.
  const [now] = useState(() => Date.now());
  const [undo, setUndo] = useState<Undo | null>(null);
  // Keep the last message on screen while the notice collapses away.
  const [shownUndo, setShownUndo] = useState<Undo | null>(null);
  if (undo && undo !== shownUndo) setShownUndo(undo);

  // The undo offer goes away on its own after a while.
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 8000);
    return () => clearTimeout(t);
  }, [undo]);

  // The parked cart belongs to an order whose payment was pending. Once that
  // order is paid there is nothing to retry, so stop offering the cart back.
  const parkedOrder = parkedState?.orderId;
  useEffect(() => {
    if (!parkedOrder) return;
    let stale = false;
    fetch(`/api/orders/${parkedOrder}/status`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!stale && d?.paid) dropParked();
      })
      .catch(() => {});
    return () => {
      stale = true;
    };
  }, [parkedOrder, dropParked]);

  const mounted = useHydrated();
  if (!mounted) {
    return (
      <div
        aria-busy="true"
        aria-label="Cargando carrito"
        className="mx-auto max-w-3xl animate-pulse space-y-4 px-5 py-8 sm:py-12"
      >
        <div className="h-8 w-40 rounded-lg bg-ink/10" />
        <div className="h-20 rounded-xl bg-ink/5" />
        <div className="h-20 rounded-xl bg-ink/5" />
        <div className="ml-auto h-24 max-w-xs rounded-xl bg-ink/5" />
        <div className="h-12 rounded-full bg-ink/10" />
      </div>
    );
  }

  function removeItem(item: CartItem) {
    remove(item.variantId);
    setUndo({ items: [item], message: `Quitaste ${item.productName} (talla ${item.size}).` });
  }

  function clearAll() {
    const snapshot = items;
    clear();
    setUndo({ items: snapshot, message: "Vaciaste el carrito." });
  }

  function restore() {
    if (!undo) return;
    for (const item of undo.items) add(item, item.quantity);
    setUndo(null);
  }

  const empty = items.length === 0;

  // The section and the undo notice keep their place in both states, so the
  // notice stays mounted (and announced) when the last item is removed.
  return (
    <>
      {empty && (
        <PageIntro
          eyebrow="Carrito"
          title="Tu carrito está vacío"
          description="Elige la faja para la recuperación de tu mascota. Tallas XS a XL, envío a toda Colombia."
        />
      )}
      <section
        className={cn(
          "mx-auto max-w-3xl px-5",
          empty ? "pb-16 sm:px-6 sm:pb-24" : "py-8 sm:py-12",
        )}
      >
      {!empty && <h1 className="text-2xl font-bold text-ink sm:text-3xl">Tu carrito</h1>}

      <div aria-live="polite" className="text-left">
        <Collapse open={undo !== null}>
          {shownUndo && (
            <div
              className={cn(
                "flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white py-2 pl-4 pr-2 shadow-card",
                empty ? "mb-6" : "mt-4",
              )}
            >
              <p className="min-w-0 text-sm text-ink/70">{shownUndo.message}</p>
              <Button variant="secondary" size="sm" onClick={restore} className="shrink-0">
                Deshacer
              </Button>
            </div>
          )}
        </Collapse>
      </div>

      {empty ? (
        <EmptyCart
          parked={liveParked(parkedState, now)}
          suggestions={suggestions}
          onRestore={restoreParked}
          onDismiss={dropParked}
        />
      ) : (
        <FilledCart
          items={items}
          onlineEnabled={onlineEnabled}
          onQty={(item, q) => setQty(item.variantId, q)}
          onRemove={removeItem}
          onClear={clearAll}
        />
      )}
      </section>
    </>
  );
}

function EmptyCart({
  parked,
  suggestions,
  onRestore,
  onDismiss,
}: {
  parked: CartItem[] | null;
  suggestions: Product[];
  onRestore: () => void;
  onDismiss: () => void;
}) {
  if (parked) {
    const units = cartCount(parked);
    return (
      <div className="mx-auto max-w-md animate-fade-up rounded-2xl border border-brand-orange/25 bg-brand-orange/5 p-4 text-left [animation-delay:60ms]">
        <p className="font-semibold text-ink">Tienes un pedido con el pago pendiente</p>
        <p className="mt-1 text-sm text-ink/70">
          Guardamos lo que ibas a comprar ({units} {units === 1 ? "unidad" : "unidades"}).
          Si ya pagaste, no hagas nada: te avisaremos cuando se confirme. Si el
          pago no se completó, recupera tu carrito e inténtalo de nuevo.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <Button onClick={onRestore}>Recuperar carrito</Button>
          <Button variant="ghost" onClick={onDismiss}>
            Descartar
          </Button>
        </div>
      </div>
    );
  }
  if (suggestions.length > 0) {
    return (
      <div className="grid animate-fade-up grid-cols-2 gap-3 [animation-delay:60ms] sm:gap-6">
        {suggestions.slice(0, 4).map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    );
  }
  return (
    <div className="animate-fade-up text-center [animation-delay:60ms]">
      <ButtonLink href="/productos" size="lg">
        Ver productos
      </ButtonLink>
    </div>
  );
}

function FilledCart({
  items,
  onlineEnabled,
  onQty,
  onRemove,
  onClear,
}: {
  items: CartItem[];
  onlineEnabled: boolean;
  onQty: (item: CartItem, qty: number) => void;
  onRemove: (item: CartItem) => void;
  onClear: () => void;
}) {
  const reduce = useReducedMotion();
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
  const waText = `¡Hola Fajicat! Quiero hacer este pedido\n\n${lines}\n\nSubtotal: ${formatCOP(
    subtotal,
  )}\nEnvío: ${shipping === 0 ? "Gratis" : formatCOP(shipping)}\nTotal: ${formatCOP(
    total,
  )}`;
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText)}`;

  function notifyWhatsApp() {
    // Email the owner once per cart content, not on every WhatsApp tap.
    const signature = `${lines}|${total}`;
    try {
      if (sessionStorage.getItem("fajicat-wa-notified") === signature) return;
      sessionStorage.setItem("fajicat-wa-notified", signature);
    } catch {
      // storage blocked: fall through and send
    }
    sendOrderEmail({
      customer: "Cliente (WhatsApp)",
      phone: "",
      channel: "WhatsApp",
      order: `${lines}\nSubtotal: ${formatCOP(subtotal)}\nEnvío: ${
        shipping === 0 ? "Gratis" : formatCOP(shipping)
      }\nTotal: ${formatCOP(total)}`,
    });
  }

  const shippingText = shipping === 0 ? "Gratis" : formatCOP(shipping);

  return (
    // pb-28 leaves room for the sticky checkout bar on phones
    <div className="pb-28 text-left sm:pb-0">
      <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
        <AnimatePresence initial={false}>
          {items.map((i) => (
            <m.li key={i.variantId} exit={reduce ? ROW_EXIT_REDUCED : ROW_EXIT}>
              <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-4">
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/productos/${i.productSlug}`}
                    className="break-words font-semibold text-ink transition-colors hover:text-brand-orange-dark"
                  >
                    {i.productName}
                  </Link>
                  <p className="text-sm text-ink/60">
                    Talla {i.size} · {formatCOP(i.unitPrice)} c/u
                  </p>
                  {i.maxQty != null && i.maxQty < MAX_QTY && i.quantity >= maxFor(i) && (
                    <p className="text-sm text-ink/70">No quedan más de esta talla.</p>
                  )}
                </div>
                <div className="flex items-center justify-between gap-3 sm:gap-4">
                  <Stepper
                    value={i.quantity}
                    onChange={(q) => onQty(i, q)}
                    min={1}
                    max={maxFor(i)}
                    label={`unidad de ${i.productName} talla ${i.size}`}
                  />
                  <div className="font-semibold tabular-nums text-ink sm:w-28 sm:text-right">
                    <PopOnChange value={i.unitPrice * i.quantity}>
                      {formatCOP(i.unitPrice * i.quantity)}
                    </PopOnChange>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(i)}
                    className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-ink/55 transition hover:bg-red-50 hover:text-red-600 active:bg-red-50 active:text-red-600 motion-safe:active:scale-95"
                    aria-label={`Quitar ${i.productName} talla ${i.size} del carrito`}
                  >
                    <CloseIcon className="h-5 w-5" />
                    <span className="hidden sm:inline">Quitar</span>
                  </button>
                </div>
              </div>
            </m.li>
          ))}
        </AnimatePresence>
      </ul>

      <div className="mt-6">
        <dl className="ml-auto max-w-xs space-y-1 text-sm">
          <div className="flex justify-between text-ink/70">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">
              <PopOnChange value={subtotal}>{formatCOP(subtotal)}</PopOnChange>
            </dd>
          </div>
          <div className="flex justify-between text-ink/70">
            <dt>Envío</dt>
            <dd className={cn("tabular-nums", shipping === 0 && "font-semibold text-brand-green-dark")}>
              <PopOnChange value={shippingText}>{shippingText}</PopOnChange>
            </dd>
          </div>
          <div className="flex justify-between border-t border-ink/10 pt-2 text-lg font-bold text-ink">
            <dt>Total</dt>
            <dd className="tabular-nums">
              <PopOnChange value={total}>{formatCOP(total)}</PopOnChange>
            </dd>
          </div>
        </dl>
        <div className="mt-3 flex justify-end">
          <Button variant="ghost" size="sm" onClick={onClear}>
            Vaciar carrito
          </Button>
        </div>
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

      <TrustBlock className="mt-6" />

      {/* Sticky total + primary CTA on phones */}
      <StickyBar
        desktop="hidden"
        label="Total"
        value={<PopOnChange value={total}>{formatCOP(total)}</PopOnChange>}
      >
        {onlineEnabled ? (
          <ButtonLink href="/checkout" size="lg" className="shrink-0">
            Pagar en línea
          </ButtonLink>
        ) : (
          <ButtonAnchor
            variant="success"
            size="lg"
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={notifyWhatsApp}
            className="shrink-0"
          >
            Pedir por WhatsApp
          </ButtonAnchor>
        )}
      </StickyBar>
    </div>
  );
}
