import { Card } from "@/components/ui";

/**
 * WhatsApp vs Web split. Tiny widget — the two numbers matter most; the bar
 * is just to make the ratio glanceable.
 */
export function ChannelSplit({
  web,
  whatsapp,
}: {
  web: number;
  whatsapp: number;
}) {
  const total = web + whatsapp;
  const webPct = total > 0 ? (web / total) * 100 : 0;
  const waPct = total > 0 ? (whatsapp / total) * 100 : 0;

  return (
    <Card>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold text-ink">Canal de venta</h2>
        <p className="text-sm text-ink/60">{total} pedidos</p>
      </div>

      {total === 0 ? (
        <p className="py-10 text-center text-sm text-ink/60">
          Sin pedidos en el período.
        </p>
      ) : (
        <>
          <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-cream">
            <div
              className="origin-left animate-grow-x bg-brand-green"
              style={{ width: `${waPct}%`, animationDelay: "240ms" }}
              title={`WhatsApp: ${whatsapp}`}
            />
            <div
              className="origin-left animate-grow-x bg-brand-orange"
              style={{ width: `${webPct}%`, animationDelay: "300ms" }}
              title={`Web: ${web}`}
            />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-brand-green/10 p-3">
              <p className="text-sm font-medium text-ink/70">WhatsApp</p>
              <p className="mt-1 text-xl font-bold text-brand-green-dark">
                {whatsapp}
              </p>
              <p className="text-sm text-ink/60">
                {waPct.toFixed(0)}% del total
              </p>
            </div>
            <div className="rounded-xl bg-brand-orange/10 p-3">
              <p className="text-sm font-medium text-ink/70">Web</p>
              <p className="mt-1 text-xl font-bold text-brand-orange-dark">
                {web}
              </p>
              <p className="text-sm text-ink/60">
                {webPct.toFixed(0)}% del total
              </p>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
