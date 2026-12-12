import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

/** Checkbox inside a full-width 44px tap row with label + optional hint. */
export function Checkbox({
  label,
  hint,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type"> & { label: ReactNode; hint?: ReactNode }) {
  return (
    <label
      className={cn(
        "flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-ink/15 bg-white px-4 py-3 transition motion-safe:active:scale-[0.99] hover:border-brand-orange/50 active:bg-brand-orange/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-orange/30 has-[:checked]:border-brand-orange has-[:checked]:bg-brand-orange/5",
        className,
      )}
    >
      <input
        type="checkbox"
        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer transition motion-safe:active:scale-90 accent-[var(--color-brand-orange)]"
        {...props}
      />
      <span className="min-w-0">
        <span className="block text-sm font-medium text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-sm text-ink/55">{hint}</span>}
      </span>
    </label>
  );
}
