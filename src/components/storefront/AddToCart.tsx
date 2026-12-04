"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart";
import { formatCOP } from "@/lib/format";
import type { Product } from "@/lib/types";
import {
  Button,
  ButtonAnchor,
  ButtonLink,
  Stepper,
  StickyBar,
  cn,
} from "@/components/ui";
import { SizeGuideDialog } from "./SizeGuideDialog";
import { SIZE_ROWS } from "./SizeGuide";
import { TrustBlock } from "./TrustBlock";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";
const MAX_QTY = 20;

export function AddToCart({ product }: { product: Product }) {
  const [variantId, setVariantId] = useState("");
  const [qty, setQty] = useState(1);
  const [flash, setFlash] = useState(false);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);

  const variant = product.variants.find((v) => v.id === variantId);
  const unitPrice = variant?.price ?? product.base_price;
  const soldOut = product.variants.every((v) => v.stock_qty <= 0);
  const maxQty = variant ? Math.max(1, Math.min(MAX_QTY, variant.stock_qty)) : MAX_QTY;
  const minPrice = product.variants.length
    ? Math.min(...product.variants.map((v) => v.price ?? product.base_price))
    : product.base_price;
  const range = variant
    ? SIZE_ROWS.find((r) => r.talla === variant.size.toUpperCase())
    : undefined;

  function selectSize(id: string) {
    const v = product.variants.find((x) => x.id === id);
    setVariantId(id);
    setAdded(false);
    if (v) setQty((q) => Math.min(q, Math.max(1, Math.min(MAX_QTY, v.stock_qty))));
  }

  function handleAdd() {
    if (!variant) return;
    add(
      {
        variantId: variant.id,
        productSlug: product.slug,
        productName: product.name,
        size: variant.size,
        unitPrice,
      },
      qty,
    );
    setAdded(true);
    setFlash(true);
    setTimeout(() => setFlash(false), 2000);
  }

  function pickSize() {
    const el = document.getElementById("size-picker");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({
      preventScroll: true,
    });
  }

  const waText = soldOut
    ? `¡Hola Fajicat! Me interesa ${product.name}, ¿cuándo tendrán disponibilidad?`
    : variant
      ? `¡Hola Fajicat! Quiero pedir: ${qty} × ${product.name} talla ${variant.size} (${formatCOP(unitPrice)} c/u)`
      : `¡Hola Fajicat! Quiero pedir ${product.name}`;
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText)}`;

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
                  "min-h-11 min-w-11 rounded-xl border px-4 py-1.5 text-sm font-semibold transition",
                  selected
                    ? "border-brand-orange bg-brand-orange text-white"
                    : "border-ink/15 text-ink hover:border-brand-orange",
                  out && "cursor-not-allowed bg-cream text-ink/45 hover:border-ink/15",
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
            value={qty}
            onChange={setQty}
            min={1}
            max={maxQty}
            label={variant ? `unidad talla ${variant.size}` : "unidad"}
          />
          {variant && variant.stock_qty > 0 && variant.stock_qty <= 5 && (
            <span className="text-sm text-ink/55">
              Quedan {variant.stock_qty}
            </span>
          )}
        </div>
      )}

      <div className="text-2xl font-bold text-ink">
        {variant || product.variants.length <= 1
          ? formatCOP(unitPrice * qty)
          : `Desde ${formatCOP(minPrice)}`}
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
              variant={variant ? "primary" : "secondary"}
              onClick={variant ? handleAdd : pickSize}
            >
              {!variant
                ? "Elige una talla"
                : flash
                  ? "¡Agregado!"
                  : "Agregar al carrito"}
            </Button>
            {whatsapp}
          </>
        )}
      </div>

      {added && (
        <ButtonLink href="/carrito" variant="secondary" size="lg" block>
          Ver carrito · Pagar
        </ButtonLink>
      )}

      <TrustBlock />

      <StickyBar
        desktop="hidden"
        label={variant ? `Talla ${variant.size}` : "Desde"}
        value={formatCOP(variant ? unitPrice * qty : minPrice)}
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
        ) : variant ? (
          <Button size="lg" onClick={handleAdd} className="shrink-0">
            {flash ? "¡Agregado!" : "Agregar"}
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
