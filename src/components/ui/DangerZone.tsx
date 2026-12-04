import type { ReactNode } from "react";

/** Red-tinted card at the bottom of a detail page for destructive actions. */
export function DangerZone({
  title = "Zona de peligro",
  description,
  children,
}: {
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-8 rounded-2xl border border-red-200 bg-red-50/40 p-4 sm:p-6">
      <h2 className="text-lg font-bold text-red-700">{title}</h2>
      {description && <p className="mt-1 text-sm text-red-700/80">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
