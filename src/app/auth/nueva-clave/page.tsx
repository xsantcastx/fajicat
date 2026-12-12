import { redirect } from "next/navigation";
import { updatePassword } from "../actions";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Alert, Field } from "@/components/ui";
import { AuthShell } from "@/components/storefront/account/AuthShell";
import { PasswordInput } from "@/components/storefront/account/PasswordInput";
import { authMessage } from "@/app/auth/messages";

export const metadata = { title: "Nueva contraseña | Fajicat", robots: { index: false, follow: false } };

/** Reached from the reset email (via /auth/callback) or from Mi cuenta → Cambiar contraseña. */
export default async function NuevaClavePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  const error = authMessage(sp.error);
  if (!isSupabaseConfigured()) redirect("/auth/login");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/auth/recuperar?error=enlace");
  }

  return (
    <AuthShell title="Nueva contraseña" intro={user.email}>
      <form action={updatePassword} className="space-y-4">
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Contraseña nueva" htmlFor="password" hint="Mínimo 6 caracteres">
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </Field>
        <Field label="Repite la contraseña" htmlFor="confirm">
          <PasswordInput
            id="confirm"
            name="confirm"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </Field>
        <SubmitButton pendingText="Guardando…">Guardar contraseña</SubmitButton>
      </form>
    </AuthShell>
  );
}
