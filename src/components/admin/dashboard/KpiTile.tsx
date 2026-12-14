/**
 * KPI tile with optional previous-period delta.
 *
 * Delta arrow color: neutral (green up / red down) for money & counts we want
 * to grow; use `invertDelta` for metrics where lower is better (pending
 * orders, refunds).
 */
export function KpiTile({
  label,
  value,
  numeric,
  prev,
  href,
  invertDelta = false,
  accent = false,
  delay = 0,
}: {
  label: string;
  /** Display value (already formatted). */
  value: string | number;
  /**
   * Raw numeric value for delta calc. Required when `value` is a formatted
   * string (e.g. `formatCOP(...)`). If `value` is a plain number, omit.
   */
  numeric?: number;
  /** Previous-period numeric value for delta calc. Omit to hide the delta. */
  prev?: number;
  href?: string;
  invertDelta?: boolean;
  accent?: boolean;
  /** Entrance delay in ms, to stagger a row of tiles. */
  delay?: number;
}) {
  const current = typeof value === "number" ? value : (numeric ?? NaN);

  let deltaEl: React.ReactNode = null;
  if (typeof prev === "number" && !Number.isNaN(current)) {
    if (prev === 0 && current === 0) {
      deltaEl = <span className="text-ink/55">—</span>;
    } else if (prev === 0) {
      deltaEl = <span className="text-brand-green-dark">Nuevo</span>;
    } else {
      const delta = ((current - prev) / prev) * 100;
      const isUp = delta >= 0;
      const good = invertDelta ? !isUp : isUp;
      const color = good ? "text-brand-green-dark" : "text-red-600";
      const arrow = isUp ? "↑" : "↓";
      deltaEl = (
        <span className={color}>
          {arrow} {Math.abs(delta).toFixed(0)}%
        </span>
      );
    }
  }

  const card = (
    <div
      className={`@container h-full rounded-2xl border bg-white p-4 shadow-sm transition sm:p-5 ${
        accent ? "border-brand-orange/40" : "border-ink/10"
      } ${
        href
          ? "hover:border-ink/20 hover:shadow-md motion-safe:active:scale-[0.98] active:bg-cream"
          : ""
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">
        {label}
      </p>
      <p
        className={`mt-2 text-lg font-bold leading-tight tabular-nums break-words @[11rem]:text-2xl ${
          accent ? "text-brand-orange" : "text-ink"
        }`}
      >
        {value}
      </p>
      {deltaEl && (
        <p className="mt-1 text-xs font-medium leading-snug">
          {deltaEl}
          <span className="ml-1 text-ink/55">vs. anterior</span>
        </p>
      )}
    </div>
  );

  // Using a plain <a> instead of next/link so this component can be a server
  // component embedded anywhere without the "use client" boundary.
  const enter = { animationDelay: `${delay}ms` };
  return href ? (
    <a href={href} className="block animate-fade-up rounded-2xl" style={enter}>
      {card}
    </a>
  ) : (
    <div className="h-full animate-fade-up" style={enter}>
      {card}
    </div>
  );
}
