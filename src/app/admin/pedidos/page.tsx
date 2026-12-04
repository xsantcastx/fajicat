import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatCOP } from "@/lib/format";
import { resolveRange } from "@/lib/dateRange";
import { DateRangePicker } from "@/components/admin/DateRangePicker";
import {
  ButtonLink,
  Button,
  Card,
  Field,
  PageHeader,
  Select,
  StatTile,
  StatusBadge,
} from "@/components/ui";

export const dynamic = "force-dynamic";

const STATUS_FILTER_OPTIONS: [string, string][] = [
  ["all", "Todos los estados"],
  ["pending", "Pendientes"],
  ["paid", "Pagados"],
  ["shipped", "Enviados"],
  ["delivered", "Entregados"],
  ["cancelled", "Cancelados"],
];

type Row = {
  id: string;
  created_at: string;
  contact_name: string | null;
  total: number | string;
  status: string;
  channel: string;
};

export default async function AdminPedidos({
  searchParams,
}: {
  searchParams: Promise<{
    range?: string;
    from?: string;
    to?: string;
    status?: string;
  }>;
}) {
  const params = await searchParams;
  const range = resolveRange(params);
  const statusFilter =
    params.status && params.status !== "all" ? params.status : null;

  const supabase = await createClient();
  let query = supabase
    .from("orders")
    .select("id, created_at, contact_name, total, status, channel")
    .gte("created_at", range.from.toISOString())
    .lte("created_at", range.to.toISOString())
    .order("created_at", { ascending: false });
  if (statusFilter) query = query.eq("status", statusFilter);
  const { data } = await query;
  const orders = (data ?? []) as Row[];

  // Summary totals
  const paidOrders = orders.filter((o) => o.status === "paid");
  const revenue = paidOrders.reduce((s, o) => s + Number(o.total), 0);
  const pendingCount = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="space-y-6">
      <PageHeader
        className="mb-0"
        title="Pedidos"
        description={<span className="capitalize">{range.label}</span>}
      />

      <DateRangePicker
        resolved={range}
        basePath="/admin/pedidos"
        keep={{ status: statusFilter ?? undefined }}
      />

      {/* Summary tiles */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Pedidos" value={orders.length} />
        <StatTile label="Ingresos" value={formatCOP(revenue)} accent />
        <StatTile label="Pagados" value={paidOrders.length} />
        <StatTile label="Pendientes" value={pendingCount} />
      </section>

      {/* Status filter — GET form so it participates in the URL */}
      <form
        method="GET"
        action="/admin/pedidos"
        className="grid grid-cols-1 gap-3 rounded-2xl border border-ink/10 bg-white p-4 sm:grid-cols-[minmax(0,16rem)_auto_auto] sm:items-end sm:justify-start"
      >
        <input type="hidden" name="range" value={range.key} />
        {range.key === "custom" && (
          <>
            <input
              type="hidden"
              name="from"
              value={new Date(range.from).toISOString().slice(0, 10)}
            />
            <input
              type="hidden"
              name="to"
              value={new Date(range.to).toISOString().slice(0, 10)}
            />
          </>
        )}
        <Field label="Estado" htmlFor="status-filter">
          <Select
            id="status-filter"
            name="status"
            defaultValue={statusFilter ?? "all"}
          >
            {STATUS_FILTER_OPTIONS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
        <Button type="submit" variant="secondary" block>
          Aplicar
        </Button>
        {statusFilter && (
          <ButtonLink
            href={`/admin/pedidos?range=${range.key}`}
            variant="ghost"
            block
          >
            Limpiar filtro
          </ButtonLink>
        )}
      </form>

      <Card padded={false} className="overflow-hidden">
        {/* Mobile: cards */}
        <ul className="divide-y divide-ink/10 sm:hidden">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/admin/pedidos/${o.id}`}
                className="block p-4 hover:bg-cream active:bg-cream"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate font-medium text-ink">
                    {o.contact_name || `#${o.id.slice(0, 8)}`}
                  </p>
                  <p className="shrink-0 text-sm font-semibold text-ink">
                    {formatCOP(Number(o.total))}
                  </p>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-sm text-ink/60">
                  <span className="truncate">
                    #{o.id.slice(0, 8)} ·{" "}
                    {new Date(o.created_at).toLocaleDateString("es-CO")} ·{" "}
                    {o.channel}
                  </span>
                  <StatusBadge status={o.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
        {/* Desktop: table */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full text-sm">
            <thead className="bg-cream text-left text-ink/60">
              <tr>
                <th className="px-4 py-3">Pedido</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Canal</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-cream">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/pedidos/${o.id}`}
                      className="font-medium text-ink hover:text-brand-orange"
                    >
                      #{o.id.slice(0, 8)}
                    </Link>
                    <div className="text-xs text-ink/60">
                      {new Date(o.created_at).toLocaleDateString("es-CO")}
                    </div>
                  </td>
                  <td className="px-4 py-3">{o.contact_name ?? "—"}</td>
                  <td className="px-4 py-3">{formatCOP(Number(o.total))}</td>
                  <td className="px-4 py-3">{o.channel}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
              {orders.length > 0 && (
                <tr className="bg-cream/50 font-semibold text-ink">
                  <td className="px-4 py-3">Total</td>
                  <td className="px-4 py-3 text-ink/60">
                    {orders.length} pedido{orders.length === 1 ? "" : "s"}
                  </td>
                  <td className="px-4 py-3">{formatCOP(revenue)}</td>
                  <td className="px-4 py-3" colSpan={2}>
                    <span className="text-xs font-normal text-ink/60">
                      Solo pagados
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {orders.length === 0 && (
          <p className="px-4 py-8 text-center text-ink/60">
            No hay pedidos en el período{statusFilter ? " y filtro" : ""}{" "}
            seleccionado.
          </p>
        )}
      </Card>
    </div>
  );
}
