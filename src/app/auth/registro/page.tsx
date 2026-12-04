import Link from "next/link";
import { signup } from "../actions";
import { Logo } from "@/components/brand/Logo";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Alert, Card, Field, Input } from "@/components/ui";

export const metadata = { title: "Crear cuenta | Fajicat", robots: { index: false, follow: true } };

export default async function RegistroPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-10 sm:py-12">
      <Link href="/">
        <Logo />
      </Link>
      <Card className="mt-8 w-full max-w-sm">
        <form action={signup} className="space-y-4">
          <h1 className="text-xl font-bold text-ink">Crear cuenta</h1>
          {sp.error && <Alert tone="error">{sp.error}</Alert>}
          <Field label="Nombre" htmlFor="full_name">
            <Input
              id="full_name"
              name="full_name"
              type="text"
              autoComplete="name"
              placeholder="Nombre"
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
            />
          </Field>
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
          <Field label="Contraseña" htmlFor="password" hint="Mínimo 6 caracteres">
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              placeholder="Contraseña (mín. 6)"
            />
          </Field>
          <SubmitButton pendingText="Creando cuenta…">Crear cuenta</SubmitButton>
          <p className="text-center text-sm text-ink/60">
            ¿Ya tienes cuenta?{" "}
            <Link
              href="/auth/login"
              className="inline-flex min-h-10 items-center font-semibold text-brand-orange"
            >
              Ingresar
            </Link>
          </p>
        </form>
      </Card>
    </main>
  );
}
