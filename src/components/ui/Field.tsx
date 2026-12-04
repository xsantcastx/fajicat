import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

// 16px text on mobile stops iOS Safari from zooming into focused inputs.
export const inputClasses = cn(
  "block w-full min-h-11 rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-base text-ink sm:text-sm",
  "placeholder:text-ink/40 transition",
  "focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25",
  "disabled:cursor-not-allowed disabled:bg-cream disabled:text-ink/50",
  "aria-invalid:border-red-400 aria-invalid:ring-red-200",
);

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn("mb-1.5 block text-sm font-medium text-ink/80", className)}
      {...props}
    />
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputClasses, className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  // Native arrow sits flush against the border on iOS/Chrome; draw our own.
  return <select className={cn(inputClasses, "select-chevron appearance-none pr-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(inputClasses, "min-h-24", className)} {...props} />;
}

/** Label + control + hint/error, stacked. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  className,
  children,
}: {
  label?: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  error?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      {label && <Label htmlFor={htmlFor}>{label}</Label>}
      {children}
      {error ? (
        <p className="mt-1.5 text-sm text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-sm text-ink/55">{hint}</p>
      ) : null}
    </div>
  );
}
