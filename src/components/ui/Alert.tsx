import type { ReactNode } from "react";
import { cn } from "./cn";

const TONES = {
  info: "border-brand-blue/40 bg-brand-blue/10 text-ink/80",
  success: "border-brand-green/40 bg-brand-green/10 text-brand-green-dark",
  warning: "border-amber-300 bg-amber-50 text-amber-900",
  error: "border-red-200 bg-red-50 text-red-700",
} as const;

export function Alert({
  tone = "info",
  className,
  children,
}: {
  tone?: keyof typeof TONES;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("animate-fade-up rounded-xl border px-4 py-3 text-sm", TONES[tone], className)}
    >
      {children}
    </div>
  );
}
