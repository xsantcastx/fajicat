import type { ReactNode } from "react";
import { cn } from "./cn";

/**
 * Phone-only bottom bar with a label/value on the left and an action on the
 * right. Static, right-aligned row from `sm:` up. Give the page/form
 * `pb-28 sm:pb-0` so the bar never covers content. Marked with
 * data-sticky-bar so the cookie banner moves above it (globals.css). The
 * WhatsApp button does not move: it is hidden on pages that have this bar
 * (see storefront/WhatsAppFab), so add a new page there too.
 * Slides up once on phones when it mounts; no motion from `sm:` up.
 */
export function StickyBar({
  label,
  value,
  children,
  desktop = "row",
  className,
}: {
  label?: ReactNode;
  value?: ReactNode;
  children: ReactNode;
  /** "row": becomes a normal row on sm+. "hidden": only exists on phones. */
  desktop?: "row" | "hidden";
  className?: string;
}) {
  return (
    <div
      data-sticky-bar
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/95 px-4 pt-3 pb-safe shadow-float backdrop-blur max-sm:animate-sheet-up",
        desktop === "row"
          ? "sm:static sm:z-auto sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none"
          : "sm:hidden",
        className,
      )}
    >
      <div className="mx-auto flex max-w-5xl items-center gap-3 sm:justify-end">
        {(label || value) && (
          <div className="min-w-0 flex-1 sm:flex-none sm:text-right">
            {label && <p className="text-xs text-ink/55">{label}</p>}
            {value && <p className="truncate text-lg font-bold text-ink">{value}</p>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
