import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { Card } from "@/components/ui";

/** Shared frame for sign-in, sign-up and recovery pages: logo, card, title. */
export function AuthShell({
  title,
  intro,
  children,
}: {
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-10 sm:py-12">
      <Link href="/" className="rounded-lg">
        <Logo />
      </Link>
      <Card className="mt-8 w-full max-w-sm animate-fade-up">
        <h1 className="animate-fade-up text-xl font-bold text-ink [animation-delay:60ms]">
          {title}
        </h1>
        {intro && (
          <p className="mt-1.5 animate-fade-up break-words text-sm text-ink/60 [animation-delay:90ms]">
            {intro}
          </p>
        )}
        <div className="mt-5 animate-fade-up [animation-delay:120ms]">{children}</div>
      </Card>
    </main>
  );
}

export const authLinkClass =
  "inline-flex min-h-11 items-center px-1 font-semibold text-brand-orange transition hover:underline active:opacity-70";
