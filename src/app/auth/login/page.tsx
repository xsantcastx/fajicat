import { Alert } from "@/components/ui";
import { authMessage } from "../messages";
import { AuthShell } from "@/components/storefront/account/AuthShell";
import { LoginForm } from "@/components/storefront/account/LoginForm";

export const metadata = { title: "Ingresar | Fajicat", robots: { index: false, follow: true } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; registered?: string }>;
}) {
  const sp = await searchParams;
  // Only fixed messages: text from the address is never shown as ours.
  const error = authMessage(sp.error);
  const notice = error ? (
    <Alert tone="error">{error}</Alert>
  ) : sp.registered ? (
    <Alert tone="success">
      Cuenta creada. Si tu correo necesita confirmación, revísalo y luego
      ingresa.
    </Alert>
  ) : null;

  return (
    <AuthShell title="Ingresar">
      <LoginForm notice={notice} />
    </AuthShell>
  );
}
