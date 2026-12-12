"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/components/ui";

/**
 * Replays a small pop when `value` changes (never on first render), so a
 * total or count that just moved catches the eye.
 */
export function PopOnChange({
  value,
  className,
  children,
}: {
  value: string | number;
  className?: string;
  children: ReactNode;
}) {
  const [shown, setShown] = useState(value);
  const [changed, setChanged] = useState(false);
  if (value !== shown) {
    setShown(value);
    setChanged(true);
  }
  return (
    <span key={value} className={cn("inline-block", changed && "animate-pop-in", className)}>
      {children}
    </span>
  );
}
