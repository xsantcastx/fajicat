"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signup } from "@/app/auth/actions";
import { EMPTY_AUTH_FORM } from "@/app/auth/form-state";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Alert, Field, Input } from "@/components/ui";
import { authLinkClass } from "./AuthShell";
import { PasswordInput } from "./PasswordInput";

/** A failed sign-up comes back through the action state, so name, phone and email stay. */
export function SignupForm() {
  const [state, action] = useActionState(signup, EMPTY_AUTH_FORM);

  return (
    <form action={action} className="space-y-4">
      {state.error && <Alert tone="error">{state.error}</Alert>}
      <Field label="Nombre" htmlFor="full_name">
        <Input
          id="full_name"
          name="full_name"
          type="text"
          autoComplete="name"
          placeholder="Nombre"
          defaultValue={state.values.full_name}
        />
      </Field>
      <Field label="Celular" htmlFor="phone">
        <Input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="Celular"
          defaultValue={state.values.phone}
        />
      </Field>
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
      <Field label="Contraseña" htmlFor="password" hint="Mínimo 6 caracteres">
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={6}
          placeholder="Contraseña (mín. 6)"
        />
      </Field>
      <SubmitButton pendingText="Creando cuenta…">Crear cuenta</SubmitButton>
      <p className="text-center text-sm text-ink/60">
        ¿Ya tienes cuenta?{" "}
        <Link href="/auth/login" className={authLinkClass}>
          Ingresar
        </Link>
      </p>
    </form>
  );
}
