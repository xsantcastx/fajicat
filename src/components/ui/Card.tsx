import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

/** Hover lift for tappable cards; reuse on any card-shaped link. */
export const INTERACTIVE_CARD =
  "transition hover:border-ink/15 hover:shadow-card motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.99]";

export function Card({
  className,
  padded = true,
  interactive = false,
  ...props
}: ComponentProps<"div"> & {
  padded?: boolean;
  /** Lifts on hover. Only for cards that are (or wrap) a link or button. */
  interactive?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-ink/10 bg-white shadow-sm",
        padded && "p-4 sm:p-6",
        interactive && INTERACTIVE_CARD,
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-start justify-between gap-3", className)}>
      <div className="min-w-0">
        <h2 className="text-lg font-bold text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-ink/60">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** KPI / summary tile (DESIGN.md §8). */
export function StatTile({
  label,
  value,
  accent = false,
}: {
  label: ReactNode;
  value: ReactNode;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-4">
      <p className="text-xs font-medium text-ink/55">{label}</p>
      <p className={cn("mt-1 truncate text-lg font-bold", accent ? "text-brand-orange" : "text-ink")}>
        {value}
      </p>
    </div>
  );
}

export function EmptyState({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/15 bg-white p-8 text-center">
      <p className="text-ink/60">{children}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
