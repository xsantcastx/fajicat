// Mirrors productos/page.tsx + ProductCard line for line so nothing jumps
// when the real grid arrives.
export default function Loading() {
  return (
    <section
      className="mx-auto max-w-5xl px-5 py-8 sm:py-12"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Cargando productos…</span>
      {/* h1: text-2xl / sm:text-3xl line boxes */}
      <div className="flex h-8 items-center sm:h-9">
        <div className="h-6 w-36 animate-pulse rounded-lg bg-ink/10 sm:h-7" />
      </div>
      {/* subtitle: mt-2, one line of body text */}
      <div className="mt-2 flex h-6 items-center">
        <div className="h-4 w-72 max-w-full animate-pulse rounded bg-ink/5" />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            aria-hidden
            className="flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm"
          >
            <div className="aspect-square animate-pulse bg-cream" />
            <div className="p-3 sm:p-4">
              <div className="flex h-[1.375rem] items-center">
                <div className="h-4 w-4/5 animate-pulse rounded bg-ink/10" />
              </div>
              <div className="mt-0.5 flex h-5 items-center">
                <div className="h-3 w-1/2 animate-pulse rounded bg-ink/5" />
              </div>
              <div className="flex h-8 items-end">
                <div className="h-4 w-2/5 animate-pulse rounded bg-brand-orange/15" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
