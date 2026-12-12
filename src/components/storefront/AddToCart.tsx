"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { MAX_QTY, useCart } from "@/lib/cart";
import { formatCOP } from "@/lib/format";
import type { Product } from "@/lib/types";
import {
  Button,
  ButtonAnchor,
  ButtonLink,
  Stepper,
  StickyBar,
  cn,
  useHydrated,
} from "@/components/ui";
import { Collapse } from "@/components/motion";
import { CheckIcon } from "@/components/brand/icons";
import { SizeGuideDialog } from "./SizeGuideDialog";
import { SIZE_ROWS } from "./SizeGuide";
import { TrustBlock } from "./TrustBlock";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";
const CONFIRM_MS = 1500;

const SWAP = { duration: 0.15, ease: [0.22, 1, 0.36, 1] } as const;

/** Add-button label that swaps to a check + "Agregado" while `done`. */
function AddLabel({ done, idle }: { done: boolean; idle: string }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {done ? (
        <m.span
          key="done"
          className="inline-flex items-center gap-2"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={SWAP}
        >
          <CheckIcon className="h-5 w-5 animate-pop-in [animation-delay:60ms]" />
          Agregado
        </m.span>
      ) : (
        <m.span
          key="idle"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={SWAP}
        >
          {idle}
        </m.span>
      )}
    </AnimatePresence>
  );
}

export function AddToCart({ product }: { product: Product }) {
  const [variantId, setVariantId] = useState("");
  const [qty, setQty] = useState(1);
  const [flash, setFlash] = useState(false);
  const [added, setAdded] = useState(false);
  const [needSize, setNeedSize] = useState(false);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const add = useCart((s) => s.add);
  const cartItems = useCart((s) => s.items);
  const hydrated = useHydrated();

  useEffect(() => () => clearTimeout(flashTimer.current), []);

  const variant = product.variants.find((v) => v.id === variantId);
  const unitPrice = variant?.price ?? product.base_price;
  const soldOut = product.variants.every((v) => v.stock_qty <= 0);
  // What this size can still take: stock (or the per-order cap) minus what is
  // already in the cart, so the cart never holds more than can be bought.
  const inCart = hydrated
    ? (cartItems.find((i) => i.variantId === variantId)?.quantity ?? 0)
    : 0;
  const limit = variant ? Math.min(MAX_QTY, variant.stock_qty) : MAX_QTY;
  const left = Math.max(0, limit - inCart);
  const full = Boolean(variant) && left === 0;
  const maxQty = Math.max(1, left);
  const count = Math.min(qty, maxQty);
  const minPrice = product.variants.length
    ? Math.min(...product.variants.map((v) => v.price ?? product.base_price))
    : product.base_price;
  const range = variant
    ? SIZE_ROWS.find((r) => r.talla === variant.size.toUpperCase())
    : undefined;

  function selectSize(id: string) {
    setVariantId(id);
    setAdded(false);
    setNeedSize(false);
  }

  function handleAdd() {
    if (!variant) {
      setNeedSize(true);
      pickSize();
      return;
    }
    if (full) return;
    add(
      {
        variantId: variant.id,
        productSlug: product.slug,
        productName: product.name,
        size: variant.size,
        unitPrice,
        maxQty: variant.stock_qty,
      },
      count,
    );
    setQty(1);
    setAdded(true);
    setFlash(true);
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(false), CONFIRM_MS);
  }

  function pickSize() {
    const el = document.getElementById("size-picker");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.querySelector<HTMLButtonElement>("[aria-pressed]:not(:disabled)")?.focus({
      preventScroll: true,
    });
  }

  const waText = soldOut
    ? `¡Hola Fajicat! Me interesa ${product.name}, ¿cuándo tendrán disponibilidad?`
    : variant
      ? `¡Hola Fajicat! Quiero pedir: ${count} × ${product.name} talla ${variant.size} (${formatCOP(unitPrice)} c/u)`
      : `¡Hola Fajicat! Quiero pedir ${product.name}`;
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText)}`;

  // Animate price changes only once the shopper has touched size or quantity.
  const touched = variantId !== "" || qty !== 1;
  const total = variant || product.variants.length <= 1 ? unitPrice * count : null;
  const barValue = variant ? unitPrice * count : minPrice;
  const sizeStatus = (talla: string) => {
    const v = product.variants.find((x) => x.size.toUpperCase() === talla);
    return !v ? ("missing" as const) : v.stock_qty > 0 ? ("ok" as const) : ("soldout" as const);
  };

  const whatsapp = (
    <ButtonAnchor
      variant="success"
      size="lg"
      block
      href={waLink}
      target="_blank"
      rel="noopener noreferrer"
    >
      Pedir por WhatsApp
    </ButtonAnchor>
  );

  return (
    <div className="space-y-5">
      {soldOut && (
        <p className="rounded-xl border border-ink/10 bg-cream px-4 py-3 text-sm font-semibold text-ink">
          Agotado por ahora. Escríbenos y te avisamos cuando haya.
        </p>
      )}

      <fieldset id="size-picker" className="min-w-0">
        <legend className="mb-2 w-full text-sm font-medium text-ink/70">
          Talla
          <SizeGuideDialog
            availability={sizeStatus}
            onPick={(talla) => {
              const v = product.variants.find(
                (x) => x.size.toUpperCase() === talla && x.stock_qty > 0,
              );
              if (v) selectSize(v.id);
            }}
          />
        </legend>
        <div className="flex flex-wrap gap-2">
          {product.variants.map((v) => {
            const out = v.stock_qty <= 0;
            const selected = v.id === variantId;
            return (
              <button
                key={v.id}
                type="button"
                disabled={out}
                aria-pressed={selected}
                onClick={() => selectSize(v.id)}
                className={cn(
                  "min-h-11 min-w-12 rounded-xl border px-4 py-1.5 text-sm font-semibold transition ease-pop",
                  selected
                    ? "border-brand-orange bg-brand-orange text-white shadow-sm motion-safe:scale-105"
                    : out
                      ? "cursor-not-allowed border-dashed border-ink/15 bg-cream text-ink/40"
                      : cn(
                          "border-ink/15 bg-white text-ink hover:border-brand-orange hover:text-brand-orange-dark",
                          needSize && "border-brand-orange/50",
                        ),
                  !out && "motion-safe:active:scale-95",
                )}
              >
                <span className={cn(out && "line-through")}>{v.size}</span>
                {out && (
                  <span className="block text-[0.7rem] font-medium leading-tight">
                    Agotado
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div aria-live="polite">
          <Collapse open={needSize && !variant}>
            <p id="size-error" className="pt-2 text-sm font-medium text-red-600">
              Elige una talla para agregar al carrito.
            </p>
          </Collapse>
        </div>
        <p aria-live="polite" className="mt-2 min-h-5 text-sm text-ink/60">
          {range
            ? `Talla ${range.talla}: largo de espalda ${range.largo} · contorno de pecho ${range.contorno}`
            : ""}
        </p>
      </fieldset>

      {!soldOut && (
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-ink/70">Cantidad</span>
          <Stepper
            value={count}
            onChange={setQty}
            min={1}
            max={maxQty}
            label={variant ? `unidad talla ${variant.size}` : "unidad"}
          />
          {variant && !full && variant.stock_qty > 0 && variant.stock_qty <= 5 && (
            <span key={variant.id} className="animate-fade-in text-sm text-ink/70">
              Quedan {variant.stock_qty}
              {inCart > 0 ? ` · ${inCart} en tu carrito` : ""}
            </span>
          )}
        </div>
      )}

      {/* Persistent live region: announced when the cart reaches the limit. */}
      <p aria-live="polite" className={cn("text-sm font-medium text-ink", !full && "sr-only")}>
        {full && variant
          ? limit < MAX_QTY
            ? `Ya tienes en el carrito ${limit === 1 ? "la única que queda" : `las ${limit} que quedan`} de la talla ${variant.size}.`
            : `Ya tienes el máximo por pedido (${MAX_QTY}) de la talla ${variant.size}.`
          : ""}
      </p>

      <div className="text-2xl font-bold tabular-nums text-ink">
        <span key={total ?? "from"} className={cn("inline-block", touched && "animate-fade-in")}>
          {total !== null ? formatCOP(total) : `Desde ${formatCOP(minPrice)}`}
        </span>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row">
        {soldOut ? (
          <>
            {whatsapp}
            <Button size="lg" block disabled>
              Agotado
            </Button>
          </>
        ) : (
          <>
            <Button
              size="lg"
              block
              variant={flash ? "success" : "primary"}
              onClick={handleAdd}
              // aria-disabled, not disabled: the button keeps keyboard focus when
              // the last unit goes in (handleAdd ignores the click).
              aria-disabled={full && !flash ? true : undefined}
              aria-describedby={needSize && !variant ? "size-error" : undefined}
              className="lg:min-w-52"
            >
              <AddLabel done={flash} idle={full ? "Ya está en tu carrito" : "Agregar al carrito"} />
            </Button>
            {whatsapp}
          </>
        )}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {flash && variant
          ? `Agregado al carrito: ${product.name}, talla ${variant.size}.`
          : ""}
      </p>

      {added && (
        <ButtonLink
          href="/carrito"
          variant="secondary"
          size="lg"
          block
          className="animate-fade-up"
        >
          Ver carrito · Pagar
        </ButtonLink>
      )}

      <TrustBlock />

      <StickyBar
        desktop="hidden"
        label={variant ? `Talla ${variant.size}` : "Desde"}
        value={
          <span key={barValue} className={cn("inline-block", touched && "animate-fade-in")}>
            {formatCOP(barValue)}
          </span>
        }
      >
        {soldOut ? (
          <ButtonAnchor
            variant="success"
            size="lg"
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0"
          >
            Pedir por WhatsApp
          </ButtonAnchor>
        ) : full && !flash ? (
          <ButtonLink href="/carrito" size="lg" className="shrink-0">
            Ver carrito
          </ButtonLink>
        ) : variant ? (
          <Button
            size="lg"
            variant={flash ? "success" : "primary"}
            onClick={handleAdd}
            className="shrink-0"
          >
            <AddLabel done={flash} idle="Agregar" />
          </Button>
        ) : (
          <Button size="lg" onClick={pickSize} className="shrink-0">
            Elegir talla
          </Button>
        )}
      </StickyBar>
    </div>
  );
}
