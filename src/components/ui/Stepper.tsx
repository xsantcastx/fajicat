"use client";

import { useState } from "react";
import { cn } from "./cn";

/** −/value/+ quantity control with 44px buttons. Controlled. */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 999,
  name,
  label,
  editable = false,
  size = "md",
  className,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  /** Also renders an input with this name so server actions read it. */
  name?: string;
  /** Accessible name, e.g. "talla M" → "Quitar una talla M". */
  label: string;
  /** Allow typing the number (numeric keyboard). */
  editable?: boolean;
  size?: "sm" | "md";
  className?: string;
}) {
  const clamp = (v: number) => Math.max(min, Math.min(max, Math.round(v) || 0));
  // Pop the number when it changes, but not on first render.
  const [shown, setShown] = useState(value);
  const [changed, setChanged] = useState(false);
  if (value !== shown) {
    setShown(value);
    setChanged(true);
  }
  const btn = size === "sm" ? "h-10 w-10" : "h-11 w-11";
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-ink/15 bg-white",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        aria-label={`Quitar una ${label}`}
        className={cn(btn, "flex items-center justify-center rounded-full text-xl text-ink/70 transition hover:bg-cream active:bg-ink/5 disabled:opacity-30")}
      >
        −
      </button>
      {editable ? (
        <input
          name={name}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          aria-label={`Cantidad ${label}`}
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          className="h-11 w-12 [appearance:textfield] bg-transparent text-center text-base font-semibold text-ink outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
      ) : (
        <>
          <span aria-live="polite" className="w-10 text-center text-base font-semibold tabular-nums text-ink">
            <span key={value} className={cn("inline-block", changed && "animate-pop-in")}>
              {value}
            </span>
          </span>
          {name && <input type="hidden" name={name} value={value} />}
        </>
      )}
      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        aria-label={`Agregar una ${label}`}
        className={cn(btn, "flex items-center justify-center rounded-full text-xl text-brand-orange transition hover:bg-brand-orange/10 active:bg-brand-orange/15 disabled:opacity-30")}
      >
        +
      </button>
    </div>
  );
}
