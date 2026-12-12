"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useFormStatus } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Alert, Button, type ButtonSize, type ButtonVariant } from "@/components/ui";
import { SubmitButton } from "./SubmitButton";

const FADE_IN = { duration: 0.2, ease: [0.22, 1, 0.36, 1] } as const;
const FADE_OUT = { duration: 0.12 } as const;

/** Cancel inside the form: locked while the delete is in flight. */
function CancelButton({ size, onClick }: { size: ButtonSize; onClick: () => void }) {
  const { pending } = useFormStatus();
  return (
    <Button variant="secondary" size={size} block disabled={pending} onClick={onClick}>
      Cancelar
    </Button>
  );
}

/** Mounts with the confirm form, so the form already exists when it runs. */
function FocusSubmit({ form }: { form: RefObject<HTMLFormElement | null> }) {
  useEffect(() => {
    form.current?.querySelector<HTMLButtonElement>('button[type="submit"]')?.focus();
  }, [form]);
  return null;
}

/**
 * Two-step delete: a trigger button swaps (calm fade, no bounce) for a
 * confirmation form. Focus moves to "Sí, eliminar" when it opens and back to
 * the trigger on cancel. The submit disables itself while the action runs.
 */
export function DeleteConfirm({
  action,
  fields,
  triggerLabel,
  message,
  triggerVariant = "danger",
  triggerSize = "lg",
  compact = false,
  className,
}: {
  action: (formData: FormData) => void | Promise<void>;
  /** Hidden inputs sent with the form (id, product_id…). */
  fields: Record<string, string>;
  triggerLabel: ReactNode;
  message: ReactNode;
  triggerVariant?: ButtonVariant;
  triggerSize?: ButtonSize;
  /** Smaller confirm row (used for inline items such as sizes). */
  compact?: boolean;
  className?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const size: ButtonSize = compact ? "md" : "lg";

  return (
    <div className={className}>
      <AnimatePresence mode="wait" initial={false}>
        {!confirming ? (
          <m.div
            key="trigger"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: FADE_IN }}
            exit={{ opacity: 0, transition: FADE_OUT }}
            onAnimationComplete={() => {
              if (!restoreFocus.current) return;
              restoreFocus.current = false;
              triggerRef.current?.focus();
            }}
          >
            <Button
              ref={triggerRef}
              variant={triggerVariant}
              size={triggerSize}
              block
              onClick={() => setConfirming(true)}
            >
              {triggerLabel}
            </Button>
          </m.div>
        ) : (
          <m.form
            key="confirm"
            ref={formRef}
            action={action}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0, transition: FADE_IN }}
            exit={{ opacity: 0, transition: FADE_OUT }}
          >
            {Object.entries(fields).map(([name, value]) => (
              <input key={name} type="hidden" name={name} value={value} />
            ))}
            <FocusSubmit form={formRef} />
            <Alert tone="error">{message}</Alert>
            <div
              className={
                compact ? "mt-3 grid grid-cols-2 gap-2 sm:flex" : "mt-3 flex flex-col gap-3 sm:flex-row"
              }
            >
              <SubmitButton variant="danger" size={size} pendingText="Eliminando…">
                Sí, eliminar
              </SubmitButton>
              <CancelButton
                size={size}
                onClick={() => {
                  restoreFocus.current = true;
                  setConfirming(false);
                }}
              />
            </div>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}
