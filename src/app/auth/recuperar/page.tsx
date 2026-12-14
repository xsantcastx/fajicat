import Link from "next/link";
import { requestPasswordReset } from "../actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Alert, Field, Input } from "@/components/ui";
import { AuthShell, authLinkClass } from "@/components/storefront/account/AuthShell";
import { authMessage } from "@/app/auth/messages";

export const metadata = { title: "Recuperar cuenta | Fajicat", robots: { index: false, follow: true } };

export default async function RecuperarPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const sp = await searchParams;
  const error = authMessage(sp.error);

  if (sp.sent) {
    return (
      <AuthShell title="Revisa tu correo">
        <div className="space-y-4">
          <Alert tone="success">
            Si hay una cuenta con ese correo, te enviamos un enlace para crear una
            contraseña nueva. Puede tardar unos minutos; revisa también spam.
          </Alert>
          <p className="text-center">
            <Link href="/auth/login" className={`${authLinkClass} text-sm`}>
              Volver a ingresar
            </Link>
          </p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Recuperar cuenta"
      intro="Escribe el correo con el que te registraste y te enviamos un enlace para crear una contraseña nueva."
    >
      <form action={requestPasswordReset} className="space-y-4">
        {error && <Alert tone="error">{error}</Alert>}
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
          />
        </Field>
        <SubmitButton pendingText="Enviando…">Enviar enlace</SubmitButton>
        <p className="text-center text-sm text-ink/60">
          ¿La recordaste?{" "}
          <Link href="/auth/login" className={authLinkClass}>
            Ingresar
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
