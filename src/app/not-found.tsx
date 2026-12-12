import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui";
import { PawSolid } from "@/components/brand/icons";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center">
      <Link
        href="/"
        aria-label="Fajicat, ir al inicio"
        className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/40 focus-visible:ring-offset-2"
      >
        <Logo />
      </Link>
      <span
        aria-hidden
        className="mt-4 flex h-16 w-16 animate-pop-in items-center justify-center rounded-full bg-brand-orange/10 text-brand-orange [animation-delay:80ms]"
      >
        <PawSolid className="h-8 w-8" />
      </span>
      <h1 className="animate-fade-up text-3xl font-bold text-ink [animation-delay:120ms]">
        Página no encontrada
      </h1>
      <p className="max-w-sm animate-fade-up text-ink/60 [animation-delay:180ms]">
        La página que buscas no existe o fue movida.
      </p>
      <div className="mt-2 flex w-full max-w-sm animate-fade-up flex-col gap-3 [animation-delay:240ms] sm:w-auto sm:max-w-none sm:flex-row">
        <ButtonLink href="/" size="lg" block>
          Volver al inicio
        </ButtonLink>
        <ButtonLink href="/productos" size="lg" variant="secondary" block>
          Ver productos
        </ButtonLink>
      </div>
    </main>
  );
}
