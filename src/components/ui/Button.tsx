import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "./cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "success"
  | "ghost"
  | "danger"
  | "inverse";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-orange text-white shadow-sm hover:bg-brand-orange-dark active:bg-brand-orange-dark",
  secondary:
    "border border-ink/15 bg-white text-ink hover:border-brand-orange hover:text-brand-orange-dark",
  success:
    "bg-brand-green text-white shadow-sm hover:bg-brand-green-dark active:bg-brand-green-dark",
  ghost: "text-ink/70 hover:bg-ink/5 hover:text-ink",
  danger: "bg-red-600 text-white shadow-sm hover:bg-red-700",
  /** White button for dark or gradient backgrounds. */
  inverse: "bg-white text-ink shadow-sm hover:bg-cream",
};

// Every size is a ≥40px tap target (CLAUDE.md mobile rules).
const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-11 px-5 text-sm",
  lg: "min-h-12 px-6 text-base",
};
const HEIGHTS: Record<ButtonSize, string> = { sm: "h-10", md: "h-11", lg: "h-12" };

export type ButtonStyleProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Full width on mobile; natural width from `sm:` up. */
  block?: boolean;
  /** Allow long labels to wrap onto two lines (keeps ≥ the size's height). */
  wrap?: boolean;
  className?: string;
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  block = false,
  wrap = false,
  className,
}: ButtonStyleProps = {}) {
  return cn(
    "inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold transition motion-safe:active:scale-[0.97]",
    wrap ? "py-2.5 text-center leading-snug" : cn("whitespace-nowrap", HEIGHTS[size]),
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/40 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    block && "w-full sm:w-auto",
    className,
  );
}

export function Button({
  variant,
  size,
  block,
  wrap,
  className,
  type = "button",
  ...props
}: ButtonStyleProps & ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, block, wrap, className })}
      {...props}
    />
  );
}

/** A Next.js <Link> styled as a button. */
export function ButtonLink({
  variant,
  size,
  block,
  wrap,
  className,
  ...props
}: ButtonStyleProps & ComponentProps<typeof Link>) {
  return (
    <Link
      className={buttonClasses({ variant, size, block, wrap, className })}
      {...props}
    />
  );
}

/** Plain <a> styled as a button — for downloads, external links, route handlers. */
export function ButtonAnchor({
  variant,
  size,
  block,
  wrap,
  className,
  ...props
}: ButtonStyleProps & ComponentProps<"a">) {
  return (
    <a
      className={buttonClasses({ variant, size, block, wrap, className })}
      {...props}
    />
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-4 w-4 animate-spin", className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
      <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
