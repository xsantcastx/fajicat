import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "./cn";

/**
 * One tappable row of a phone list (DESIGN.md §8): title + trailing value on
 * line 1, meta + badge on line 2. Whole row is the link, ≥64px tall.
 */
export function ListRow({
  href,
  title,
  value,
  meta,
  badge,
  className,
}: {
  href: string;
  title: ReactNode;
  value?: ReactNode;
  meta?: ReactNode;
  badge?: ReactNode;
  className?: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className={cn("block min-h-16 px-4 py-3 transition hover:bg-cream active:bg-cream", className)}
      >
        <div className="flex items-baseline justify-between gap-3">
          <p className="min-w-0 truncate font-medium text-ink">{title}</p>
          {value != null && <p className="shrink-0 text-sm font-semibold text-ink">{value}</p>}
        </div>
        {(meta || badge) && (
          <div className="mt-1 flex items-center justify-between gap-3 text-sm text-ink/55">
            <span className="min-w-0 truncate">{meta}</span>
            {badge}
          </div>
        )}
      </Link>
    </li>
  );
}
