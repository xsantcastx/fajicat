import { Alert, PageHeader } from "@/components/ui";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { InvoiceForm, type InvoiceInitial } from "@/components/admin/InvoiceForm";
import { updateInvoice } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

type Item = { size: string | null; quantity: number };
type Client = { id: string; name: string };

export default async function EditarFactura({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const supabase = await createClient();

  const [orderRes, clientsRes] = await Promise.all([
    supabase
      .from("orders")
      .select("*, items:order_items(size, quantity)")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("clients").select("id, name").order("name"),
  ]);

  if (!orderRes.data) notFound();
  const order = orderRes.data;
  const clients = (clientsRes.data ?? []) as Client[];

  const quantities: Record<string, number> = {
    XS: 0,
    S: 0,
    M: 0,
    L: 0,
    XL: 0,
  };
  for (const it of (order.items ?? []) as Item[]) {
    if (it.size && it.size in quantities) {
      quantities[it.size] += Number(it.quantity);
    }
  }

  const initial: InvoiceInitial = {
    orderId: id,
    clientId: order.client_id ?? "",
    date: new Date(order.created_at).toISOString().slice(0, 10),
    quantities,
    totalOverride:
      order.promo_total != null ? String(Number(order.promo_total)) : "",
    notes: order.notes ?? "",
  };

  return (
    <div className="max-w-2xl">
      <PageHeader
        back={{ href: `/admin/pedidos/${id}`, label: "Pedido" }}
        title="Editar factura"
        description={`Pedido #${id.slice(0, 8)}. Al guardar se reemplazan todas las líneas.`}
      />
      {sp.error && <Alert tone="error">{sp.error}</Alert>}
      <InvoiceForm
        clients={clients}
        initial={initial}
        action={updateInvoice}
        submitLabel="Guardar cambios"
        pendingLabel="Guardando…"
      />
    </div>
  );
}
