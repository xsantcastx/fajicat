import Link from "next/link";
import { requestPasswordReset } from "../actions";
import { Logo } from "@/components/brand/Logo";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Alert, Card, Field, Input } from "@/components/ui";

export const metadata = { title: "Recuperar cuenta | Fajicat", robots: { index: false, follow: true } };

export default async function RecuperarPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const sp = await searchParams;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-10 sm:py-12">
      <Link href="/">
        <Logo />
      </Link>
      <Card className="mt-8 w-full max-w-sm">
        {sp.sent ? (
          <div className="space-y-4">
            <h1 className="text-xl font-bold text-ink">Revisa tu correo</h1>
            <Alert tone="success">
              Si hay una cuenta con ese correo, te enviamos un enlace para crear una
              contraseña nueva. Puede tardar unos minutos; revisa también spam.
            </Alert>
            <Link
              href="/auth/login"
              className="flex min-h-10 items-center justify-center text-sm font-semibold text-brand-orange"
            >
              Volver a ingresar
            </Link>
          </div>
        ) : (
          <form action={requestPasswordReset} className="space-y-4">
            <h1 className="text-xl font-bold text-ink">Recuperar cuenta</h1>
            <p className="text-sm text-ink/60">
              Escribe el correo con el que te registraste y te enviamos un enlace para
              crear una contraseña nueva.
            </p>
            {sp.error && <Alert tone="error">{sp.error}</Alert>}
            <Field label="Correo" htmlFor="email">
              <Input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                placeholder="Correo"
              />
            </Field>
            <SubmitButton pendingText="Enviando…">Enviar enlace</SubmitButton>
            <p className="text-center text-sm text-ink/60">
              ¿La recordaste?{" "}
              <Link
                href="/auth/login"
                className="inline-flex min-h-10 items-center font-semibold text-brand-orange"
              >
                Ingresar
              </Link>
            </p>
          </form>
        )}
      </Card>
    </main>
  );
}
