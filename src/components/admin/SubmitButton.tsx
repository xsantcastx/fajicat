"use client";

import { useFormStatus } from "react-dom";
import {
  Spinner,
  buttonClasses,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/ui";

/**
 * Submit button for `<form action={serverAction}>`: disables itself and shows
 * a spinner while the action runs (prevents duplicate submits).
 */
export function SubmitButton({
  children,
  pendingText = "Guardando…",
  disabled = false,
  variant = "primary",
  size = "lg",
  block = true,
  className,
}: {
  children: React.ReactNode;
  pendingText?: string;
  disabled?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      aria-busy={pending}
      className={buttonClasses({ variant, size, block, className })}
    >
      {pending ? (
        <>
          <Spinner />
          {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
