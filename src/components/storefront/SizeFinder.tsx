"use client";

import { useState } from "react";
import { Button, Field, Input } from "@/components/ui";
import { SIZE_ROWS } from "./SizeGuide";

/** "18 – 22 cm" → [18, 22] */
const range = (s: string) => s.match(/\d+/g)!.map(Number) as [number, number];
const SIZES = SIZE_ROWS.map((r) => ({ talla: r.talla, largo: range(r.largo), contorno: range(r.contorno) }));

/**
 * Smallest size whose range reaches the measurement. Gaps between ranges
 * (e.g. 34.5 cm) and "between two sizes" round up, as the guide advises.
 */
function sizeFor(cm: number, key: "largo" | "contorno") {
  const i = SIZES.findIndex((s) => cm <= s[key][1]);
  return i; // -1 = bigger than XL
}

export function recommendSize(chest: number, back?: number) {
  if (!(chest > 0)) return null;
  if (chest < SIZES[0].contorno[0] - 3) return { kind: "small" as const };
  let i = sizeFor(chest, "contorno");
  if (back && back > 0) {
    const j = sizeFor(back, "largo");
    i = i === -1 || j === -1 ? -1 : Math.max(i, j);
  }
  if (i === -1) return { kind: "big" as const };
  const s = SIZES[i];
  // Within 1 cm of the top of the range: tell them it's snug.
  const snug = chest > s.contorno[1] - 1 && i < SIZES.length - 1;
  return { kind: "ok" as const, talla: s.talla, snug, next: snug ? SIZES[i + 1].talla : null };
}

/** Two measurements in, one size out. `onPick` selects it in the cart. */
export function SizeFinder({ onPick }: { onPick?: (talla: string) => void }) {
  const [chest, setChest] = useState("");
  const [back, setBack] = useState("");
  const rec = recommendSize(Number(chest.replace(",", ".")), Number(back.replace(",", ".")) || undefined);

  return (
    <div className="rounded-2xl border border-brand-orange/25 bg-brand-orange/5 p-4">
      <p className="font-bold text-ink">Encuentra su talla</p>
      <p className="mt-1 text-sm text-ink/65">Mide con una cinta métrica y escribe los centímetros.</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Field label="Contorno pecho" htmlFor="sf-chest">
          <Input
            id="sf-chest"
            inputMode="decimal"
            placeholder="cm"
            value={chest}
            onChange={(e) => setChest(e.target.value)}
          />
        </Field>
        <Field label="Largo espalda" htmlFor="sf-back" hint="Opcional">
          <Input
            id="sf-back"
            inputMode="decimal"
            placeholder="cm"
            value={back}
            onChange={(e) => setBack(e.target.value)}
          />
        </Field>
      </div>

      {rec && (
        <div className="mt-3 rounded-xl bg-white p-3" aria-live="polite">
          {rec.kind === "ok" ? (
            <>
              <p className="text-ink">
                Te recomendamos la talla{" "}
                <b className="text-2xl text-brand-orange">{rec.talla}</b>
              </p>
              {rec.snug && (
                <p className="mt-1 text-sm text-ink/65">
                  Está en el límite: si prefieres que quede más holgada, elige {rec.next}.
                </p>
              )}
              {onPick && (
                <Button block className="mt-3" onClick={() => onPick(rec.talla)}>
                  Elegir talla {rec.talla}
                </Button>
              )}
            </>
          ) : (
            <p className="text-sm text-ink/75">
              {rec.kind === "big"
                ? "Tu mascota es más grande que nuestra talla XL."
                : "Esa medida es más pequeña que nuestra talla XS."}{" "}
              Escríbenos por WhatsApp y te ayudamos a encontrar una opción.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
