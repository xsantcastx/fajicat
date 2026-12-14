import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { channelLabel, formatCOP } from "@/lib/format";
import { bucketize, resolveRange } from "@/lib/dateRange";
import { DateRangePicker } from "@/components/admin/DateRangePicker";
import { KpiTile } from "@/components/admin/dashboard/KpiTile";
import { RevenueTrend } from "@/components/admin/dashboard/RevenueTrend";
import { SizeBars } from "@/components/admin/dashboard/SizeBars";
import { ChannelSplit } from "@/components/admin/dashboard/ChannelSplit";
import { ButtonLink, Card, PageHeader, StatusBadge } from "@/components/ui";

// The layout's title template only reaches child folders, so this one is written in full.
export const metadata = { title: "Dashboard | Admin Fajicat" };

export const dynamic = "force-dynamic";

type OrderRow = {
  id: string;
  created_at: string;
  contact_name: string | null;
  total: number | string;
  status: string;
  channel: string;
  client_id?: string | null;
};

type ItemRow = {
  size: string | null;
  quantity: number;
};

type LowStock = {
  size: string;
  stock_qty: number;
  position: number;
  product: { name: string; slug: string } | { name: string; slug: string }[] | null;
};

const LOW_STOCK = 5;

export default async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const range = resolveRange(params);
  const supabase = await createClient();

  const fromISO = range.from.toISOString();
  const toISO = range.to.toISOString();
  const prevFromISO = range.prevFrom.toISOString();
  const prevToISO = range.prevTo.toISOString();

  const [
    ordersInRangeRes,
    prevOrdersRes,
    itemsInRangeRes,
    recentRes,
    lowStockRes,
    clientsRes,
    productsRes,
  ] = await Promise.all([
    // Every order in range (we compute revenue / counts / channel / trend in JS)
    supabase
      .from("orders")
      .select("id, created_at, total, status, channel")
      .gte("created_at", fromISO)
      .lte("created_at", toISO),
    // Previous-period orders — only fields needed for delta
    supabase
      .from("orders")
      .select("total, status")
      .gte("created_at", prevFromISO)
      .lte("created_at", prevToISO),
    // Paid line items in range for the talla widget
    supabase
      .from("order_items")
      .select("size, quantity, orders!inner(status, created_at)")
      .eq("orders.status", "paid")
      .gte("orders.created_at", fromISO)
      .lte("orders.created_at", toISO),
    // Recent orders (ignores range — always the last 5 anywhere)
    supabase
      .from("orders")
      .select("id, created_at, contact_name, total, status, channel, client_id")
      .order("created_at", { ascending: false })
      .limit(5),
    // Live stock — present-tense, not date-scoped
    supabase
      .from("product_variants")
      .select("size, stock_qty, position, product:products(name, slug)")
      .order("position")
      .limit(100),
    supabase.from("clients").select("*", { count: "exact", head: true }),
    supabase.from("products").select("*", { count: "exact", head: true }),
  ]);

  const ordersInRange = (ordersInRangeRes.data ?? []) as OrderRow[];
  const prevOrders = (prevOrdersRes.data ?? []) as Pick<
    OrderRow,
    "total" | "status"
  >[];
  const items = (itemsInRangeRes.data ?? []) as ItemRow[];
  const recent = (recentRes.data ?? []) as OrderRow[];
  const variants = (lowStockRes.data ?? []) as LowStock[];
  // Group sizes under their product, in the variants' own order
  const inventory = new Map<string, { name: string; sizes: LowStock[] }>();
  for (const v of variants) {
    const p = Array.isArray(v.product) ? v.product[0] : v.product;
    const key = p?.slug ?? "?";
    if (!inventory.has(key)) inventory.set(key, { name: p?.name ?? "Producto", sizes: [] });
    inventory.get(key)!.sizes.push(v);
  }
  const totalUnits = variants.reduce((s, v) => s + v.stock_qty, 0);
  const lowCount = variants.filter((v) => v.stock_qty < LOW_STOCK).length;

  const paidOrders = ordersInRange.filter((o) => o.status === "paid");
  const revenue = paidOrders.reduce((s, o) => s + Number(o.total), 0);
  const paidCount = paidOrders.length;
  const pendingCount = ordersInRange.filter(
    (o) => o.status === "pending",
  ).length;
  const avgTicket = paidCount > 0 ? revenue / paidCount : 0;

  const prevPaid = prevOrders.filter((o) => o.status === "paid");
  const prevRevenue = prevPaid.reduce((s, o) => s + Number(o.total), 0);
  const prevPaidCount = prevPaid.length;
  const prevPending = prevOrders.filter((o) => o.status === "pending").length;
  const prevAvgTicket = prevPaidCount > 0 ? prevRevenue / prevPaidCount : 0;

  // Revenue trend buckets
  const trend = bucketize(
    range,
    paidOrders.map((o) => ({
      at: new Date(o.created_at),
      value: Number(o.total),
    })),
  );

  // Talla aggregation
  const bySizeMap = new Map<string, number>();
  for (const it of items) {
    if (!it.size) continue;
    bySizeMap.set(it.size, (bySizeMap.get(it.size) ?? 0) + it.quantity);
  }
  const bySize = Array.from(bySizeMap.entries()).map(([size, qty]) => ({
    size,
    qty,
  }));

  // Channel split
  const web = ordersInRange.filter((o) => o.channel === "web").length;
  const whatsapp = ordersInRange.filter((o) => o.channel === "whatsapp").length;

  return (
    <div className="space-y-6">
      <PageHeader
        className="mb-0"
        title="Dashboard"
        description={<span className="capitalize">{range.label}</span>}
        actions={
          <ButtonLink href="/admin/facturas/nueva" block>
            + Nueva factura
          </ButtonLink>
        }
      />

      <div className="animate-fade-up [animation-delay:40ms]">
        <DateRangePicker resolved={range} basePath="/admin" />
      </div>

      {/* KPIs */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiTile
          delay={80}
          label="Ingresos"
          value={formatCOP(revenue)}
          numeric={revenue}
          prev={prevRevenue}
          accent
        />
        <KpiTile
          delay={140}
          label="Pedidos pagados"
          value={paidCount}
          prev={prevPaidCount}
          href={`/admin/pedidos?range=${range.key}&status=paid`}
        />
        <KpiTile
          delay={200}
          label="Ticket promedio"
          value={formatCOP(Math.round(avgTicket))}
          numeric={Math.round(avgTicket)}
          prev={Math.round(prevAvgTicket)}
        />
        <KpiTile
          delay={260}
          label="Pendientes"
          value={pendingCount}
          prev={prevPending}
          invertDelta
          href={`/admin/pedidos?range=${range.key}&status=pending`}
        />
      </section>

      {/* Trend + tallas */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="animate-fade-up [animation-delay:320ms] lg:col-span-2">
          <RevenueTrend buckets={trend} bucket={range.bucket} />
        </div>
        <div className="animate-fade-up [animation-delay:380ms]">
          <SizeBars data={bySize} />
        </div>
      </section>

      {/* Canal + últimos + stock */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="animate-fade-up [animation-delay:440ms]">
          <ChannelSplit web={web} whatsapp={whatsapp} />
        </div>

        <Card className="animate-fade-up [animation-delay:500ms]">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-ink">Últimos pedidos</h2>
            <Link
              href="/admin/pedidos"
              className="-mr-2 inline-flex h-10 items-center rounded-full px-2 text-sm font-semibold text-brand-orange-dark hover:underline"
            >
              Ver todos →
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-6 text-center text-sm text-ink/60">
              Aún no hay pedidos.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-ink/10">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/admin/pedidos/${o.id}`}
                    className="-mx-2 flex min-h-14 items-center justify-between gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-cream active:bg-ink/5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {o.contact_name || `#${o.id.slice(0, 8)}`}
                      </p>
                      <p className="text-sm text-ink/60">
                        {new Date(o.created_at).toLocaleDateString("es-CO", {
                          timeZone: "America/Bogota",
                        })}{" "}
                        · {channelLabel(o)}
                      </p>
                    </div>
                    <StatusBadge status={o.status} />
                    <span className="min-w-20 shrink-0 text-right text-sm font-semibold text-ink">
                      {formatCOP(Number(o.total))}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="animate-fade-up [animation-delay:560ms]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink">Inventario</h2>
              <p className="text-sm text-ink/60">
                {totalUnits} unidades
                {lowCount > 0 && (
                  <span className="font-semibold text-amber-700">
                    {" "}· {lowCount} talla{lowCount === 1 ? "" : "s"} con poco stock
                  </span>
                )}
              </p>
            </div>
            <Link
              href="/admin/productos"
              className="-mr-2 inline-flex h-10 shrink-0 items-center rounded-full px-2 text-sm font-semibold text-brand-orange-dark transition-colors hover:bg-brand-orange/10 active:bg-brand-orange/15"
            >
              Editar →
            </Link>
          </div>
          {inventory.size === 0 ? (
            <p className="mt-6 text-center text-sm text-ink/60">Sin productos</p>
          ) : (
            <div className="mt-4 space-y-4">
              {[...inventory.values()].map((p) => (
                <div key={p.name}>
                  <p className="mb-2 text-sm font-semibold text-ink">{p.name}</p>
                  <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {p.sizes.map((v) => {
                      const out = v.stock_qty === 0;
                      const low = !out && v.stock_qty < LOW_STOCK;
                      return (
                        <li
                          key={v.size}
                          className={
                            "flex min-h-[4.5rem] flex-col items-center justify-center rounded-xl border px-2 py-2 text-center " +
                            (out
                              ? "border-red-300 bg-red-50"
                              : low
                                ? "border-amber-300 bg-amber-50"
                                : "border-ink/10 bg-cream/60")
                          }
                        >
                          <p className="text-sm font-semibold text-ink/60">{v.size}</p>
                          <p
                            className={
                              "text-lg font-bold tabular-nums " +
                              (out ? "text-red-600" : low ? "text-amber-700" : "text-ink")
                            }
                          >
                            {out ? "Agotado" : v.stock_qty}
                          </p>
                          {low && <p className="text-xs font-semibold text-amber-700">Poco stock</p>}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>

      {/* Quick actions */}
      <section className="grid animate-fade-up grid-cols-1 gap-3 [animation-delay:620ms] sm:grid-cols-3">
        <QuickAction
          href="/admin/facturas/nueva"
          title="Nueva factura"
          subtitle="Crear una factura para un cliente"
        />
        <QuickAction
          href="/admin/clientes/nuevo"
          title="Nuevo cliente"
          subtitle="Guardar un cliente nuevo"
        />
        <QuickAction
          href="/admin/productos/nuevo"
          title="Nuevo producto"
          subtitle="Agregar un producto al catálogo"
        />
      </section>

      {/* Footnote for totals */}
      <p className="text-sm text-ink/55">
        {productsRes.count ?? 0} productos · {clientsRes.count ?? 0} clientes
      </p>
    </div>
  );
}

function QuickAction({
  href,
  title,
  subtitle,
}: {
  href: string;
  title: string;
  subtitle: string;
}) {
  return (
    <Link
      href={href}
      className="group flex min-h-16 items-center gap-4 rounded-2xl border border-brand-orange/25 bg-brand-orange/5 px-5 py-4 transition hover:border-brand-orange hover:bg-brand-orange/10 active:bg-brand-orange/15 motion-safe:active:scale-[0.99]"
    >
      <div>
        <p className="font-bold text-ink">{title}</p>
        <p className="text-sm text-ink/60">{subtitle}</p>
      </div>
      <span className="ml-auto text-brand-orange transition-transform motion-safe:group-hover:translate-x-0.5">
        →
      </span>
    </Link>
  );
}
