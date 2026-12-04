import { Card } from "@/components/ui";

/** Skeleton shown while any admin page loads: header + a few cards. */
export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Cargando">
      <div className="space-y-3">
        <div className="h-8 w-48 rounded-lg bg-ink/10" />
        <div className="h-4 w-64 max-w-full rounded bg-ink/10" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-2xl border border-ink/10 bg-white" />
        ))}
      </div>
      {[0, 1].map((i) => (
        <Card key={i}>
          <div className="space-y-3">
            <div className="h-5 w-40 rounded bg-ink/10" />
            <div className="h-4 w-full rounded bg-ink/10" />
            <div className="h-4 w-5/6 rounded bg-ink/10" />
            <div className="h-4 w-2/3 rounded bg-ink/10" />
          </div>
        </Card>
      ))}
    </div>
  );
}
