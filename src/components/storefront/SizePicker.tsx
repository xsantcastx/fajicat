"use client";

import { useId, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Button, cn } from "@/components/ui";
import { FADE } from "@/components/motion";
import { CatOnPedestal } from "./CatOnPedestal";
import { SIZE_GUIDE, SIZE_LIMITS, SIZE_NOTE, WEIGH_STEPS, sizeForWeight } from "@/lib/size-guide";

export type SizeStatus = "ok" | "soldout" | "missing";

const { min, max, step } = SIZE_LIMITS;
const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n * 10) / 10));
const kgText = (n: number) => n.toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/**
 * Interactive size picker: a cat sits on a pedestal that weighs it. Slide (or tap
 * − / +) to its weight; the cat grows, its faja changes colour and the
 * matching size from the official guide lights up. `onPick` selects the size
 * in the cart; `availability` explains sold-out sizes instead of offering them.
 */
export function SizePicker({
  className,
  onPick,
  availability,
  showSteps = true,
}: {
  className?: string;
  onPick?: (talla: string) => void;
  availability?: (talla: string) => SizeStatus;
  showSteps?: boolean;
}) {
  const id = useId();
  const [kg, setKg] = useState(3.5);
  const rec = sizeForWeight(kg)!;
  const status = availability?.(rec.talla) ?? "ok";
  const fallback = status !== "ok" && rec.next && availability?.(rec.next) === "ok" ? rec.next : null;

  return (
    <div className={cn("@container", className)}>
      <div className="grid items-center gap-6 @2xl:grid-cols-[1.1fr_1fr] @2xl:gap-10">
        {/* Stage: the cat on its pedestal, with a soft spotlight behind */}
        <div className="relative mx-auto w-full max-w-md">
          <div className="relative overflow-hidden rounded-3xl border border-ink/10 bg-[radial-gradient(circle_at_50%_38%,#fff_0%,#fff6ea_45%,#f6ecdc_100%)] px-3 pt-2 shadow-card sm:px-6">
            <CatOnPedestal kg={kg} talla={rec.talla} label={`Gato de ${kgText(kg)} kg sentado en un pedestal con su faja: talla ${rec.talla}`} />
          </div>
        </div>

        {/* Controls + result */}
        <div>
          <label htmlFor={`${id}-kg`} className="block text-lg font-bold text-ink">
            ¿Cuánto pesa tu gato?
          </label>
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setKg((v) => clamp(v - 0.5))}
              aria-label="Restar medio kilo"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-white text-2xl font-bold text-ink shadow-sm transition hover:border-brand-orange motion-safe:active:scale-90"
            >
              −
            </button>
            <p className="min-w-0 flex-1 text-center">
              <span className="text-4xl font-extrabold tabular-nums text-ink">{kgText(kg)}</span>
              <span className="ml-1 text-xl font-semibold text-ink/70">kg</span>
            </p>
            <button
              type="button"
              onClick={() => setKg((v) => clamp(v + 0.5))}
              aria-label="Sumar medio kilo"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-white text-2xl font-bold text-ink shadow-sm transition hover:border-brand-orange motion-safe:active:scale-90"
            >
              +
            </button>
          </div>
          <input
            id={`${id}-kg`}
            type="range"
            min={min}
            max={max}
            step={step}
            value={kg}
            onChange={(e) => setKg(clamp(Number(e.target.value)))}
            aria-valuetext={`${kgText(kg)} kilos`}
            className="mt-3 h-11 w-full cursor-pointer accent-brand-orange"
          />

          <div className="mt-4 rounded-2xl border border-ink/10 bg-white p-4 shadow-card" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={`${rec.talla}-${rec.next}-${status}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={FADE}
              >
                <p className="flex items-center gap-3 text-lg text-ink">
                  <span>Su talla es</span>
                  <b className="inline-flex h-12 min-w-12 items-center justify-center rounded-xl bg-ink px-3 text-2xl text-white shadow-sm ring-2 ring-brand-orange ring-offset-2">
                    {rec.talla}
                  </b>
                </p>
                <p className="mt-2 text-base text-ink/75">
                  {rec.row.peso} · {rec.row.edad}
                </p>
                {rec.next && (
                  <p className="mt-2 text-base text-ink/75">
                    Está en el límite: si tiene mucho pelo o es grande de cuerpo, elige {rec.next}.
                  </p>
                )}
                {onPick && status === "ok" && (
                  <Button block size="lg" className="mt-3" onClick={() => onPick(rec.talla)}>
                    Elegir talla {rec.talla}
                  </Button>
                )}
                {onPick && status !== "ok" && (
                  <>
                    <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-base font-medium text-ink">
                      {status === "soldout"
                        ? `La talla ${rec.talla} está agotada en este modelo.`
                        : `Este modelo no viene en talla ${rec.talla}.`}{" "}
                      {fallback
                        ? `Como está en el límite, la talla ${fallback} también le sirve.`
                        : "Escríbenos por WhatsApp y te ayudamos."}
                    </p>
                    {fallback && (
                      <Button block size="lg" className="mt-3" onClick={() => onPick(fallback)}>
                        Elegir talla {fallback}
                      </Button>
                    )}
                  </>
                )}
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <SizeTable active={rec.talla} />
      <p className="mt-3 text-base text-ink/75">
        <b className="text-ink">Nota:</b> {SIZE_NOTE}
      </p>

      {showSteps && (
        <div className="mt-6">
          <p className="text-lg font-bold text-ink">¿No sabes cuánto pesa? Así lo pesas en casa:</p>
          <ol className="mt-3 grid grid-cols-1 gap-3 @xl:grid-cols-3">
            {WEIGH_STEPS.map((s, i) => (
              <li key={s} className="flex gap-3 rounded-2xl border border-ink/10 bg-white p-4 shadow-card">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-lg font-bold text-white">
                  {i + 1}
                </span>
                <span className="text-base text-ink">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

/** The official XS–XL table (weight + age), with the current size highlighted. */
export function SizeTable({ active }: { active?: string }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/10 bg-white">
      <table className="w-full text-base">
        <caption className="sr-only">Guía de tallas Fajicat por peso y edad</caption>
        <thead className="bg-cream text-left text-ink/75">
          <tr>
            <th scope="col" className="px-3 py-3 sm:px-4">Talla</th>
            <th scope="col" className="px-3 py-3 sm:px-4">Peso</th>
            <th scope="col" className="px-3 py-3 sm:px-4">Edad</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">
          {SIZE_GUIDE.map((r) => {
            const on = r.talla === active;
            return (
              <tr key={r.talla} className={cn("transition-colors", on && "bg-brand-orange/10")} aria-current={on || undefined}>
                <td className={cn("px-3 py-3 font-bold text-ink sm:px-4", on && "border-l-4 border-brand-orange")}>{r.talla}</td>
                <td className="whitespace-nowrap px-3 py-3 text-ink sm:px-4">{r.peso}</td>
                <td className="px-3 py-3 text-ink sm:px-4">{r.edad}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
