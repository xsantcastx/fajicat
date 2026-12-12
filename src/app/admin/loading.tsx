import { Card } from "@/components/ui";

/**
 * Skeleton shown while any admin page loads. Mirrors the dashboard shell
 * (header + action, period picker, KPI tiles, two panels) so the page
 * doesn't jump when the real content lands.
 */
export default function AdminLoading() {
  return (
    <div
      className="animate-fade-in space-y-6 [animation-delay:120ms]"
      role="status"
      aria-busy="true"
      aria-label="Cargando"
    >
      <div className="animate-pulse space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <div className="h-8 w-48 rounded-lg bg-ink/10" />
            <div className="h-4 w-64 max-w-full rounded bg-ink/10" />
          </div>
          <div className="h-11 w-full rounded-full bg-ink/10 sm:w-40" />
        </div>
        <div className="h-12 w-full rounded-2xl border border-ink/10 bg-white sm:w-72" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl border border-ink/10 bg-white p-4">
              <div className="h-3 w-16 rounded bg-ink/10" />
              <div className="mt-3 h-6 w-24 rounded bg-ink/10" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <div className="h-5 w-40 rounded bg-ink/10" />
            <div className="mt-6 h-40 rounded-xl bg-ink/5" />
          </Card>
          <Card>
            <div className="space-y-3">
              <div className="h-5 w-32 rounded bg-ink/10" />
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-4 w-full rounded bg-ink/10" />
              ))}
            </div>
          </Card>
        </div>
      </div>
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
