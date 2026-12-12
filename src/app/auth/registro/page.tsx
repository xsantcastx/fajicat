import { AuthShell } from "@/components/storefront/account/AuthShell";
import { SignupForm } from "@/components/storefront/account/SignupForm";

export const metadata = { title: "Crear cuenta | Fajicat", robots: { index: false, follow: true } };

export default function RegistroPage() {
  return (
    <AuthShell title="Crear cuenta">
      <SignupForm />
    </AuthShell>
  );
}
