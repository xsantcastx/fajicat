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
  formAction,
  name,
  value,
}: {
  children: React.ReactNode;
  pendingText?: string;
  disabled?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  className?: string;
  /** Submit to a different server action than the form's (e.g. a delete). */
  formAction?: (formData: FormData) => void | Promise<void>;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      aria-busy={pending}
      formAction={formAction}
      name={name}
      value={value}
      className={buttonClasses({ variant, size, block, className })}
    >
      {pending ? (
        <span className="inline-flex animate-fade-in items-center gap-2">
          <Spinner />
          {pendingText}
        </span>
      ) : (
        children
      )}
    </button>
  );
}
