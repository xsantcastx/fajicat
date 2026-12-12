import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "./cn";

/**
 * One tappable row of a phone list (DESIGN.md §8): title + trailing value on
 * line 1, meta + badge on line 2. Whole row is the link, ≥64px tall, with a
 * chevron that says "opens" and a press tint for touch.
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
        className={cn(
          "group flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-cream active:bg-ink/5",
          className,
        )}
      >
        <div className="min-w-0 flex-1">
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
        </div>
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 shrink-0 text-ink/30 transition motion-safe:group-hover:translate-x-0.5 group-hover:text-brand-orange"
          aria-hidden="true"
        >
          <path d="m8 4 6 6-6 6" />
        </svg>
      </Link>
    </li>
  );
}
