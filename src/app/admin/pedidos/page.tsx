import { createClient } from "@/lib/supabase/server";
import { channelLabel, formatCOP } from "@/lib/format";
import { resolveRange, toISODate } from "@/lib/dateRange";
import { DateRangePicker } from "@/components/admin/DateRangePicker";
import { OrdersTable, type OrderRow } from "@/components/admin/OrdersTable";
import {
  Alert,
  ButtonLink,
  Button,
  Field,
  Input,
  PageHeader,
  Select,
  StatTile,
} from "@/components/ui";

export const metadata = { title: "Pedidos" };

export const dynamic = "force-dynamic";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-CO", { timeZone: "America/Bogota" });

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
  client_id: string | null;
};

/** Turns a free-text search into a PostgREST `or` filter (name/email/phone/id prefix). */
function searchFilter(q: string) {
  // Commas/parens/quotes would break the filter syntax; % and * are wildcards.
  const t = q.replace(/[,()"'%*\\]/g, " ").trim();
  const parts = [`contact_name.ilike.*${t}*`, `contact_email.ilike.*${t}*`, `contact_phone.ilike.*${t}*`];
  const hex = t.replace(/^#/, "").replace(/-/g, "").toLowerCase();
  if (/^[0-9a-f]{1,32}$/.test(hex)) {
    const lo = hex.padEnd(32, "0");
    const hi = hex.padEnd(32, "f");
    const uuid = (h: string) =>
      `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
    parts.push(`and(id.gte.${uuid(lo)},id.lte.${uuid(hi)})`);
  }
  return parts.join(",");
}

export default async function AdminPedidos({
  searchParams,
}: {
  searchParams: Promise<{
    range?: string;
    from?: string;
    to?: string;
    status?: string;
    q?: string;
    deleted?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const range = resolveRange(params);
  const statusFilter =
    params.status && params.status !== "all" ? params.status : null;
  const q = (params.q ?? "").trim();

  const supabase = await createClient();
  let query = supabase
    .from("orders")
    .select("id, created_at, contact_name, total, status, channel, client_id")
    .order("created_at", { ascending: false });
  // A text search looks through all time, so the date range is ignored.
  if (q) {
    query = query.or(searchFilter(q)).limit(200);
  } else {
    query = query
      .gte("created_at", range.from.toISOString())
      .lte("created_at", range.to.toISOString());
  }
  if (statusFilter) query = query.eq("status", statusFilter);
  const { data } = await query;
  const orders = (data ?? []) as Row[];

  // Summary totals
  const paidOrders = orders.filter((o) => o.status === "paid");
  const revenue = paidOrders.reduce((s, o) => s + Number(o.total), 0);
  const pendingCount = orders.filter((o) => o.status === "pending").length;

  // Flag likely double-submits: same client + total + day as an older order.
  const seen = new Set<string>();
  const dup = new Set<string>();
  for (const o of [...orders].reverse()) {
    const key = `${o.client_id ?? o.contact_name}|${Number(o.total)}|${fmtDate(o.created_at)}`;
    if (seen.has(key)) dup.add(o.id);
    else seen.add(key);
  }
  const rows: OrderRow[] = orders.map((o) => ({
    id: o.id,
    date: fmtDate(o.created_at),
    name: o.contact_name || `#${o.id.slice(0, 8)}`,
    total: formatCOP(Number(o.total)),
    channel: channelLabel(o),
    status: o.status,
    duplicate: dup.has(o.id),
  }));

  const backParams = new URLSearchParams();
  for (const k of ["range", "from", "to", "status", "q"] as const) {
    if (params[k]) backParams.set(k, params[k]!);
  }
  const backHref = `/admin/pedidos${backParams.size ? `?${backParams}` : ""}`;

  return (
    <div className="space-y-6">
      <PageHeader
        className="mb-0"
        title="Pedidos"
        description={
          q ? (
            <>Resultados para “{q}” (todas las fechas)</>
          ) : (
            <span className="capitalize">{range.label}</span>
          )
        }
        actions={
          <ButtonLink href="/admin/facturas/nueva" block>
            + Nueva factura
          </ButtonLink>
        }
      />

      {params.deleted && (
        <Alert tone="success">
          {Number(params.deleted) > 1
            ? `${params.deleted} pedidos eliminados.`
            : "Eliminado correctamente."}
        </Alert>
      )}
      {params.error && <Alert tone="error">{params.error}</Alert>}

      {!q && (
        <DateRangePicker
          resolved={range}
          basePath="/admin/pedidos"
          keep={{ status: statusFilter ?? undefined }}
        />
      )}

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
        className="grid grid-cols-1 gap-3 rounded-2xl border border-ink/10 bg-white p-4 sm:grid-cols-[minmax(0,18rem)_minmax(0,14rem)_auto_auto] sm:items-end sm:justify-start"
      >
        <input type="hidden" name="range" value={range.key} />
        {range.key === "custom" && (
          <>
            <input
              type="hidden"
              name="from"
              value={toISODate(range.from)}
            />
            <input
              type="hidden"
              name="to"
              value={toISODate(range.to)}
            />
          </>
        )}
        <Field label="Buscar" htmlFor="order-search">
          <Input
            id="order-search"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Nombre, correo, teléfono o #"
          />
        </Field>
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
        {(statusFilter || q) && (
          <ButtonLink
            href={`/admin/pedidos?range=${range.key}`}
            variant="ghost"
            block
          >
            Limpiar filtros
          </ButtonLink>
        )}
      </form>

      <OrdersTable
        orders={rows}
        back={backHref}
        footer={[`${orders.length} pedido${orders.length === 1 ? "" : "s"}`, formatCOP(revenue)]}
      />
      {orders.length === 0 && (
        <p className="px-4 py-8 text-center text-ink/60">
          {q
            ? "No encontramos pedidos con esa búsqueda."
            : `No hay pedidos en el período${statusFilter ? " y filtro" : ""} seleccionado.`}
        </p>
      )}
    </div>
  );
}
