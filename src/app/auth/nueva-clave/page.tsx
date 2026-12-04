import Link from "next/link";
import { redirect } from "next/navigation";
import { updatePassword } from "../actions";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Logo } from "@/components/brand/Logo";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Alert, Card, Field, Input } from "@/components/ui";

export const metadata = { title: "Nueva contraseña | Fajicat", robots: { index: false, follow: false } };

/** Reached from the reset email (via /auth/callback) or from Mi cuenta → Cambiar contraseña. */
export default async function NuevaClavePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  if (!isSupabaseConfigured()) redirect("/auth/login");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect(`/auth/recuperar?error=${encodeURIComponent("El enlace venció o ya se usó. Pide uno nuevo.")}`);
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-10 sm:py-12">
      <Link href="/">
        <Logo />
      </Link>
      <Card className="mt-8 w-full max-w-sm">
        <form action={updatePassword} className="space-y-4">
          <h1 className="text-xl font-bold text-ink">Nueva contraseña</h1>
          <p className="break-all text-sm text-ink/60">{user.email}</p>
          {sp.error && <Alert tone="error">{sp.error}</Alert>}
          <Field label="Contraseña nueva" htmlFor="password" hint="Mínimo 6 caracteres">
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </Field>
          <Field label="Repite la contraseña" htmlFor="confirm">
            <Input
              id="confirm"
              name="confirm"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </Field>
          <SubmitButton pendingText="Guardando…">Guardar contraseña</SubmitButton>
        </form>
      </Card>
    </main>
  );
}
