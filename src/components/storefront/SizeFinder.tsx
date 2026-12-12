"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Button, Field, Input } from "@/components/ui";
import { Collapse, FADE } from "@/components/motion";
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

export type SizeStatus = "ok" | "soldout" | "missing";

/**
 * Two measurements in, one size out. `onPick` selects it in the cart;
 * `availability` says whether this product can be bought in that size, so a
 * sold-out size is explained here and never offered as a button.
 */
export function SizeFinder({
  onPick,
  availability,
}: {
  onPick?: (talla: string) => void;
  availability?: (talla: string) => SizeStatus;
}) {
  const [chest, setChest] = useState("");
  const [back, setBack] = useState("");
  const rec = recommendSize(Number(chest.replace(",", ".")), Number(back.replace(",", ".")) || undefined);
  const status = rec?.kind === "ok" ? (availability?.(rec.talla) ?? "ok") : "ok";
  // On the limit of a sold-out size, the next one up is a fair second choice.
  const fallback =
    rec?.kind === "ok" && status !== "ok" && rec.next && availability?.(rec.next) === "ok"
      ? rec.next
      : null;

  return (
    <div className="rounded-2xl border border-brand-orange/25 bg-brand-orange/5 p-4">
      <p className="font-bold text-ink">Encuentra su talla</p>
      <p className="mt-1 text-sm text-ink/65">Mide con una cinta métrica y escribe los centímetros.</p>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Contorno pecho" htmlFor="sf-chest">
          <Input
            id="sf-chest"
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="done"
            placeholder="cm"
            value={chest}
            onChange={(e) => setChest(e.target.value)}
          />
        </Field>
        <Field label="Largo espalda" htmlFor="sf-back" hint="Opcional">
          <Input
            id="sf-back"
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="done"
            placeholder="cm"
            value={back}
            onChange={(e) => setBack(e.target.value)}
          />
        </Field>
      </div>

      {/* Persistent live region so each new result is announced. */}
      <div aria-live="polite">
        <Collapse open={rec !== null}>
          <div className="pt-3">
            <div className="rounded-xl bg-white p-3 shadow-sm">
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={rec ? (rec.kind === "ok" ? `ok-${rec.talla}-${rec.snug}-${status}` : rec.kind) : "none"}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={FADE}
                >
                  {rec?.kind === "ok" ? (
                    <>
                      <p className="flex items-center gap-3 text-ink">
                        <span>Te recomendamos la talla</span>
                        <b className="inline-flex h-11 min-w-11 animate-pop-in items-center justify-center rounded-xl bg-brand-orange px-3 text-xl text-white shadow-sm">
                          {rec.talla}
                        </b>
                      </p>
                      {rec.snug && (
                        <p className="mt-2 text-sm text-ink/65">
                          Está en el límite: si prefieres que quede más holgada, elige {rec.next}.
                        </p>
                      )}
                      {onPick && status === "ok" && (
                        <Button block className="mt-3" onClick={() => onPick(rec.talla)}>
                          Elegir talla {rec.talla}
                        </Button>
                      )}
                      {onPick && status !== "ok" && (
                        <>
                          <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-sm font-medium text-ink">
                            {status === "soldout"
                              ? `La talla ${rec.talla} está agotada en este modelo.`
                              : `Este modelo no viene en talla ${rec.talla}.`}{" "}
                            {fallback
                              ? `Como está en el límite, la talla ${fallback} también le sirve.`
                              : status === "soldout"
                                ? "Escríbenos por WhatsApp y te avisamos cuando llegue."
                                : "Escríbenos por WhatsApp y te ayudamos a encontrar una opción."}
                          </p>
                          {fallback && (
                            <Button block className="mt-3" onClick={() => onPick(fallback)}>
                              Elegir talla {fallback}
                            </Button>
                          )}
                        </>
                      )}
                    </>
                  ) : rec ? (
                    <p className="text-sm text-ink/75">
                      {rec.kind === "big"
                        ? "Tu mascota es más grande que nuestra talla XL."
                        : "Esa medida es más pequeña que nuestra talla XS."}{" "}
                      Escríbenos por WhatsApp y te ayudamos a encontrar una opción.
                    </p>
                  ) : null}
                </m.div>
              </AnimatePresence>
            </div>
          </div>
        </Collapse>
      </div>
    </div>
  );
}
