"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login } from "@/app/auth/actions";
import { EMPTY_AUTH_FORM } from "@/app/auth/form-state";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Alert, Field, Input } from "@/components/ui";
import { authLinkClass } from "./AuthShell";
import { PasswordInput } from "./PasswordInput";

/**
 * `notice` is a message decided by the page (account created, expired link).
 * A failed login comes back through the action state, so the email stays.
 */
export function LoginForm({ notice }: { notice?: React.ReactNode }) {
  const [state, action] = useActionState(login, EMPTY_AUTH_FORM);

  return (
    <form action={action} className="space-y-4">
      {!state.error && notice}
      {state.error && <Alert tone="error">{state.error}</Alert>}
      <Field label="Correo" htmlFor="email">
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          required
          placeholder="Correo"
          defaultValue={state.values.email}
        />
      </Field>
      <Field label="Contraseña" htmlFor="password">
        <PasswordInput
          id="password"
          name="password"
          autoComplete="current-password"
          required
          placeholder="Contraseña"
        />
      </Field>
      <div className="-mt-2 flex justify-end">
        <Link href="/auth/recuperar" className={`${authLinkClass} text-sm`}>
          ¿Olvidaste tu contraseña?
        </Link>
      </div>
      <SubmitButton pendingText="Ingresando…">Ingresar</SubmitButton>
      <p className="text-center text-sm text-ink/60">
        ¿No tienes cuenta?{" "}
        <Link href="/auth/registro" className={authLinkClass}>
          Regístrate
        </Link>
      </p>
    </form>
  );
}
