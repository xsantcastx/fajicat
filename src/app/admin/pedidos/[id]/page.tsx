import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateOrderStatus } from "@/app/admin/actions";
import { channelLabel, formatCOP, whatsappNumber } from "@/lib/format";
import { DeleteOrderButton } from "@/components/admin/DeleteOrderButton";
import { SubmitButton } from "@/components/admin/SubmitButton";
import {
  Alert,
  ButtonAnchor,
  ButtonLink,
  Card,
  CardHeader,
  Field,
  DangerZone,
  PageHeader,
  Select,
  StatusBadge,
} from "@/components/ui";

export const metadata = { title: "Pedido" };

export const dynamic = "force-dynamic";

const STATUSES: [string, string][] = [
  ["pending", "Pendiente"],
  ["paid", "Pagado"],
  ["shipped", "Enviado"],
  ["delivered", "Entregado"],
  ["cancelled", "Cancelado"],
];

const NEXT_STATUS: Record<string, [string, string]> = {
  pending: ["paid", "pagado"],
  paid: ["shipped", "enviado"],
  shipped: ["delivered", "entregado"],
};

type Item = {
  id: string;
  product_name: string;
  size: string | null;
  quantity: number;
  line_total: number | string;
};

export default async function OrderDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("id", id)
    .maybeSingle();
  if (!order) notFound();

  // Only manual invoices (saved client, no online payment) can be edited.
  const isInvoice = Boolean(order.client_id) && !order.payment_provider;
  const next = NEXT_STATUS[order.status];
  const wa = whatsappNumber(order.contact_phone);
  const tel = (order.contact_phone ?? "").replace(/[^\d+]/g, "");
  const items = (order.items ?? []) as Item[];
  const addr = (order.shipping_address ?? {}) as {
    address?: string;
    city?: string;
    notes?: string;
  };

  return (
    <div className="max-w-2xl space-y-4 sm:space-y-6">
      <PageHeader
        className="mb-0"
        back={{ href: "/admin/pedidos", label: "Pedidos" }}
        title={`${isInvoice ? "Factura" : "Pedido"} #${order.id.slice(0, 8)}`}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            {new Date(order.created_at).toLocaleDateString("es-CO", {
              timeZone: "America/Bogota",
            })}
            <StatusBadge status={order.status} />
            <span className="text-ink/55">· {channelLabel(order)}</span>
          </span>
        }
        actions={
          <>
            <ButtonLink
              href={`/admin/pedidos/${order.id}/factura`}
              size="lg"
              block
            >
              Ver factura / PDF
            </ButtonLink>
            {isInvoice && (
              <ButtonLink
                href={`/admin/pedidos/${order.id}/editar`}
                variant="secondary"
                size="lg"
                block
              >
                Editar
              </ButtonLink>
            )}
          </>
        }
      />

      {sp.saved && <Alert tone="success">Cambios guardados.</Alert>}
      {sp.error && <Alert tone="error">{sp.error}</Alert>}

      {next && (
        <form action={updateOrderStatus}>
          <input type="hidden" name="id" value={order.id} />
          <input type="hidden" name="status" value={next[0]} />
          <SubmitButton pendingText="Actualizando…">
            Marcar como {next[1]}
          </SubmitButton>
        </form>
      )}

      <Card>
        <CardHeader title="Productos" className="mb-2" />
        <ul className="divide-y divide-ink/10">
          {items.map((it) => (
            <li
              key={it.id}
              className="flex items-start justify-between gap-3 py-3 text-sm"
            >
              <span className="min-w-0 text-ink">
                {it.quantity} × {it.product_name}
                {it.size && <span className="text-ink/60"> ({it.size})</span>}
              </span>
              <span className="shrink-0 font-medium text-ink">
                {formatCOP(Number(it.line_total))}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-1 flex justify-between border-t border-ink/10 pt-3 text-base font-bold text-ink">
          <span>Total</span>
          <span>{formatCOP(Number(order.total))}</span>
        </div>
      </Card>

      <Card className="text-sm">
        <CardHeader title="Cliente" className="mb-2" />
        <p className="font-medium text-ink">{order.contact_name ?? "—"}</p>
        <p className="mt-1 break-words text-ink/70">
          {order.contact_phone ?? "—"} · {order.contact_email ?? "—"}
        </p>
        {wa && (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:flex">
            <ButtonAnchor
              href={`https://wa.me/${wa}`}
              target="_blank"
              rel="noopener"
              variant="secondary"
              block
            >
              WhatsApp
            </ButtonAnchor>
            <ButtonAnchor href={`tel:${tel}`} variant="secondary" block>
              Llamar
            </ButtonAnchor>
          </div>
        )}
        <p className="mt-1 text-ink/70">
          {[addr.address, addr.city].filter(Boolean).join(", ") || "—"}
        </p>
        {addr.notes && <p className="mt-2 text-ink/60">Notas: {addr.notes}</p>}
      </Card>

      <Card>
        <form
          action={updateOrderStatus}
          className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,16rem)_auto] sm:items-end sm:justify-start"
        >
          <input type="hidden" name="id" value={order.id} />
          <Field label="Estado" htmlFor="order-status">
            <Select
              id="order-status"
              name="status"
              defaultValue={order.status}
            >
              {STATUSES.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <SubmitButton pendingText="Actualizando…">Actualizar</SubmitButton>
        </form>
      </Card>

      <DangerZone
        description={`Eliminar ${isInvoice ? "esta factura" : "este pedido"} también borra todas sus líneas. No se puede deshacer.`}
      >
        <DeleteOrderButton
          orderId={order.id}
          label={`${isInvoice ? "factura" : "pedido"} #${order.id.slice(0, 8)}`}
          kind={isInvoice ? "factura" : "pedido"}
        />
      </DangerZone>
    </div>
  );
}
