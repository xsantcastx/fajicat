import Link from "next/link";
import { login } from "../actions";
import { Logo } from "@/components/brand/Logo";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Alert, Card, Field, Input } from "@/components/ui";

export const metadata = { title: "Ingresar | Fajicat", robots: { index: false, follow: true } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; registered?: string }>;
}) {
  const sp = await searchParams;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-10 sm:py-12">
      <Link href="/">
        <Logo />
      </Link>
      <Card className="mt-8 w-full max-w-sm">
        <form action={login} className="space-y-4">
          <h1 className="text-xl font-bold text-ink">Ingresar</h1>
          {sp.registered && (
            <Alert tone="success">
              Cuenta creada. Si tu correo necesita confirmación, revísalo y luego
              ingresa.
            </Alert>
          )}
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
          <Field label="Contraseña" htmlFor="password">
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Contraseña"
            />
          </Field>
          <div className="-mt-2 flex justify-end">
            <Link
              href="/auth/recuperar"
              className="inline-flex min-h-10 items-center text-sm font-semibold text-brand-orange"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <SubmitButton pendingText="Ingresando…">Ingresar</SubmitButton>
          <p className="text-center text-sm text-ink/60">
            ¿No tienes cuenta?{" "}
            <Link
              href="/auth/registro"
              className="inline-flex min-h-10 items-center font-semibold text-brand-orange"
            >
              Regístrate
            </Link>
          </p>
        </form>
      </Card>
    </main>
  );
}
