import type { ReactNode } from "react";
import { cn } from "@/components/ui";
import { PawSolid, StitchLine } from "@/components/brand/icons";

/**
 * Page title block for every storefront page, in the home hero's voice:
 * paw eyebrow, heavy title, optional Pacifico accent stitched underneath.
 *
 * - `lg` (default): centered, soft brand glow behind. Collection/brand pages.
 * - `md`: left-aligned and quieter, no own padding: sits inside a reading
 *   column (legal pages).
 */
export function PageIntro({
  eyebrow,
  title,
  accent,
  description,
  size = "lg",
  children,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  /** Script phrase after the title, e.g. "sin el cono". */
  accent?: string;
  description?: ReactNode;
  size?: "lg" | "md";
  /** Extra row under the description (facts, buttons). */
  children?: ReactNode;
  className?: string;
}) {
  const lg = size === "lg";
  return (
    <section className={cn("relative", lg && "overflow-hidden", className)}>
      {lg && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(45%_70%_at_15%_10%,rgb(238_127_26/0.12),transparent_70%),radial-gradient(45%_70%_at_85%_30%,rgb(111_197_232/0.16),transparent_70%)]"
        />
      )}
      <div
        className={cn(
          "relative",
          lg ? "mx-auto max-w-3xl px-5 pb-8 pt-10 text-center sm:px-6 sm:pb-10 sm:pt-14" : "pb-2",
        )}
      >
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-brand-orange-dark">
          <PawSolid className="h-4 w-4" />
          {eyebrow}
        </span>
        <h1
          className={cn(
            "mt-3 font-extrabold tracking-tight text-ink text-balance",
            lg ? "text-4xl leading-[1.08] sm:text-5xl" : "text-3xl leading-tight sm:text-4xl",
          )}
        >
          {title}
          {accent && (
            <>
              {" "}
              <span className="relative inline-block font-script font-normal text-brand-orange">
                {accent}
                <StitchLine className="absolute -bottom-2 left-0 h-3 w-full text-brand-green" />
              </span>
            </>
          )}
        </h1>
        {!accent && lg && <StitchLine className="mx-auto mt-4 h-3 w-40 text-brand-orange" />}
        {description && (
          <p
            className={cn(
              "leading-relaxed text-ink/70",
              lg ? "mx-auto mt-5 max-w-xl text-base sm:text-lg" : "mt-4 text-base",
              accent && lg && "mt-7",
            )}
          >
            {description}
          </p>
        )}
        {children && <div className={cn("mt-6", lg && "flex justify-center")}>{children}</div>}
      </div>
    </section>
  );
}

/** Short facts row under a PageIntro: check-marked, wraps on phones. */
export function IntroFacts({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-ink/65">
      {items.map((t) => (
        <li key={t} className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand-green" />
          {t}
        </li>
      ))}
    </ul>
  );
}
