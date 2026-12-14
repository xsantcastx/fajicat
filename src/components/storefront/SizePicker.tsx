"use client";

import { useId, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Button, cn } from "@/components/ui";
import { FADE, SPRING_SOFT } from "@/components/motion";
import { SIZE_GUIDE, SIZE_LIMITS, SIZE_NOTE, WEIGH_STEPS, sizeForWeight } from "@/lib/size-guide";

export type SizeStatus = "ok" | "soldout" | "missing";

const { min, max, step } = SIZE_LIMITS;
const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n * 10) / 10));
const kgText = (n: number) => n.toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/** Faja colour per size, so the cat visibly "changes suit" as the size changes. */
const SUIT: Record<string, string> = { XS: "#f6b26b", S: "#ee7f1a", M: "#8dbf3c", L: "#3fb6b0", XL: "#9b7bd4" };

/**
 * Interactive size picker: a cat stands on a bathroom scale. Slide (or tap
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
  const grow = 0.72 + ((kg - min) / (max - min)) * 0.5;

  return (
    <div className={cn("@container", className)}>
      <div className="grid items-center gap-6 @2xl:grid-cols-[1.1fr_1fr] @2xl:gap-10">
        {/* Stage: cat on a scale, tilted slightly in 3D */}
        <div className="relative mx-auto w-full max-w-md [perspective:900px]">
          <div className="rounded-3xl border border-ink/10 bg-gradient-to-b from-cream to-white p-4 shadow-card [transform:rotateX(6deg)] sm:p-6">
            <svg viewBox="0 0 240 190" className="w-full" role="img" aria-label={`Gato de ${kgText(kg)} kg en una báscula: talla ${rec.talla}`}>
              <ellipse cx="120" cy="176" rx="92" ry="9" fill="#333b3b" opacity="0.08" />
              {/* Scale */}
              <rect x="38" y="148" width="164" height="22" rx="11" fill="#333b3b" />
              <rect x="44" y="144" width="152" height="10" rx="5" fill="#e9e6df" />
              <rect x="96" y="152" width="48" height="15" rx="4" fill="#1f2525" />
              <text x="120" y="163.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#8dbf3c" fontFamily="ui-monospace, monospace">
                {kgText(kg)} kg
              </text>
              {/* Cat, grows from its feet */}
              <m.g
                animate={{ scale: grow }}
                transition={SPRING_SOFT}
                style={{ originX: "120px", originY: "144px", transformBox: "view-box" }}
              >
                <path d="M178 104 C206 98 214 70 200 52" stroke="#7a6a5f" strokeWidth="9" strokeLinecap="round" fill="none" />
                <rect x="84" y="112" width="11" height="32" rx="5.5" fill="#8b7a6e" />
                <rect x="104" y="114" width="11" height="30" rx="5.5" fill="#8b7a6e" />
                <rect x="148" y="112" width="11" height="32" rx="5.5" fill="#8b7a6e" />
                <rect x="166" y="112" width="11" height="32" rx="5.5" fill="#8b7a6e" />
                <ellipse cx="130" cy="104" rx="56" ry="27" fill="#a08f82" />
                {/* Faja over the torso */}
                <clipPath id={`${id}-body`}>
                  <ellipse cx="130" cy="104" rx="56" ry="27" />
                </clipPath>
                <m.rect
                  x="92" y="74" width="66" height="60"
                  clipPath={`url(#${id}-body)`}
                  animate={{ fill: SUIT[rec.talla] }}
                  transition={FADE}
                />
                <g clipPath={`url(#${id}-body)`} fill="#fff" opacity="0.55">
                  <circle cx="104" cy="92" r="3" /><circle cx="122" cy="104" r="3" /><circle cx="140" cy="90" r="3" />
                  <circle cx="110" cy="118" r="3" /><circle cx="146" cy="114" r="3" />
                </g>
                <path d="M92 80 v50 M158 80 v50" stroke="#fff" strokeWidth="2" strokeDasharray="3 3" opacity="0.7" />
                {/* Head */}
                <path d="M62 62 L60 38 L78 52 Z M92 52 L106 38 L102 62 Z" fill="#a08f82" />
                <circle cx="82" cy="70" r="24" fill="#a08f82" />
                <path d="M66 46 L64 41 L71 48 Z M98 48 L101 42 L96 50 Z" fill="#f4b6a8" />
                <circle cx="73" cy="67" r="3.2" fill="#333b3b" />
                <circle cx="91" cy="67" r="3.2" fill="#333b3b" />
                <path d="M79 76 h6 l-3 3 z" fill="#e08a7c" />
                <path d="M82 79 q-4 5 -8 2 M82 79 q4 5 8 2" stroke="#333b3b" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                <path d="M66 77 h-14 M66 81 l-13 4 M98 77 h14 M98 81 l13 4" stroke="#333b3b" strokeWidth="1" opacity="0.5" />
              </m.g>
            </svg>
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
