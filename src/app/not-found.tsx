import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center">
      <Link href="/">
        <Logo />
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-ink">Página no encontrada</h1>
      <p className="text-ink/60">La página que buscas no existe o fue movida.</p>
      <ButtonLink href="/" size="lg" className="mt-2">
        Volver al inicio
      </ButtonLink>
    </main>
  );
}
