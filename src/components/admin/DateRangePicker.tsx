import Link from "next/link";
import {
  type RangeKey,
  type ResolvedRange,
  rangeHref,
  rangePresets,
  toISODate,
} from "@/lib/dateRange";
import { Button, Card, Field, Input, cn } from "@/components/ui";

/**
 * URL-driven date range picker. Preset chips are plain <Link>s; the custom
 * range is a GET <form> — so filters are shareable and work without JS.
 */
export function DateRangePicker({
  resolved,
  basePath,
  keep = {},
}: {
  resolved: ResolvedRange;
  basePath: string;
  /** Other query params to preserve (e.g. status filter). */
  keep?: Record<string, string | undefined>;
}) {
  const presets = rangePresets();
  const fromISO = toISODate(resolved.from);
  const toISO = toISODate(resolved.to);

  return (
    <Card padded={false} className="p-4">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {presets.map((p) => {
          const active = resolved.key === p.key;
          return (
            <Link
              key={p.key}
              href={rangeHref(basePath, { range: p.key }, keep)}
              aria-current={active ? "true" : undefined}
              className={cn(
                "inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold transition",
                active
                  ? "bg-brand-orange text-white shadow-sm"
                  : "border border-ink/10 bg-white text-ink/70 hover:border-brand-orange/40 hover:text-brand-orange",
              )}
            >
              {p.label}
            </Link>
          );
        })}
      </div>

      <form
        method="GET"
        action={basePath}
        className="mt-3 grid grid-cols-1 gap-3 border-t border-ink/10 pt-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <input type="hidden" name="range" value="custom" />
        {Object.entries(keep).map(([k, v]) =>
          v ? <input key={k} type="hidden" name={k} value={v} /> : null,
        )}
        <Field label="Desde" htmlFor="range-from">
          <Input id="range-from" type="date" name="from" defaultValue={fromISO} />
        </Field>
        <Field label="Hasta" htmlFor="range-to">
          <Input id="range-to" type="date" name="to" defaultValue={toISO} />
        </Field>
        <Button type="submit" variant="secondary" block>
          Aplicar
        </Button>
      </form>
      <p className="mt-3 text-sm text-ink/60">
        Período:{" "}
        <span className="font-medium capitalize text-ink/80">
          {resolved.label}
        </span>
      </p>
    </Card>
  );
}

// Re-export the type so pages don't have to double-import
export type { ResolvedRange, RangeKey };
