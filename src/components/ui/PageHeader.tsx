import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "./cn";

/**
 * Standard admin page header: optional back link, title, description, and
 * actions. Actions stack full-width under the title on mobile and sit on the
 * right from `sm:` up.
 */
export function PageHeader({
  title,
  description,
  back,
  actions,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  back?: { href: string; label?: string };
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-6 animate-fade-up", className)}>
      {back && (
        <Link
          href={back.href}
          className="group -ml-2 mb-2 inline-flex h-10 items-center gap-1 rounded-full px-2 text-sm font-medium text-ink/60 transition hover:text-brand-orange active:bg-ink/5"
        >
          <span aria-hidden="true" className="transition-transform motion-safe:group-hover:-translate-x-0.5">←</span> {back.label ?? "Volver"}
        </Link>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
          {description && <p className="mt-1 text-sm text-ink/60 sm:text-base">{description}</p>}
        </div>
        {actions && (
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
