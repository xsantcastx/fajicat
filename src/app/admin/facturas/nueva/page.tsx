import { Alert, PageHeader } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { InvoiceForm, type FrequentClient } from "@/components/admin/InvoiceForm";
import { createInvoice } from "@/app/admin/actions";
import { loadInvoicePrices } from "@/lib/invoice";

export const metadata = { title: "Nueva factura" };

export const dynamic = "force-dynamic";

type Client = { id: string; name: string; prices?: Record<string, number> | null };

export default async function NuevaFactura({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; client?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();
  const [{ data }, prices, { data: history }] = await Promise.all([
    supabase.from("clients").select("id, name, prices").order("name"),
    loadInvoicePrices(supabase),
    supabase
      .from("orders")
      .select("client_id, created_at, items:order_items(size, quantity)")
      .not("client_id", "is", null)
      .neq("status", "cancelled")
      .order("created_at", { ascending: false })
      .limit(300),
  ]);
  const clients = (data ?? []) as Client[];
  const frequent = frequentClients(clients, (history ?? []) as HistoryRow[]);
  const defaultClientId = clients.some((c) => c.id === sp.client) ? sp.client : undefined;

  return (
    <div className="max-w-2xl">
      <PageHeader
        back={{ href: "/admin/pedidos", label: "Pedidos" }}
        title="Nueva factura"
        description="Las cantidades se calculan solas. Puedes poner un total con promoción."
      />
      {sp.error && (
        <Alert tone="error" className="mt-2">
          {sp.error}
        </Alert>
      )}
      <InvoiceForm
        clients={clients}
        frequent={frequent}
        prices={prices}
        defaultClientId={defaultClientId}
        action={createInvoice}
      />
    </div>
  );
}

type HistoryRow = {
  client_id: string;
  created_at: string;
  items: { size: string | null; quantity: number }[] | null;
};

/**
 * Clients who get invoiced most, newest first, with what they ordered last
 * time so one tap fills the whole form.
 */
function frequentClients(clients: Client[], history: HistoryRow[]): FrequentClient[] {
  const names = new Map(clients.map((c) => [c.id, c.name]));
  const byClient = new Map<string, FrequentClient>();
  for (const o of history) {
    const name = names.get(o.client_id);
    if (!name) continue;
    const seen = byClient.get(o.client_id);
    if (seen) {
      seen.count += 1;
      continue;
    }
    // history is newest-first, so the first order we see is the last one
    const quantities: Record<string, number> = {};
    for (const it of o.items ?? []) {
      if (it.size) quantities[it.size] = (quantities[it.size] ?? 0) + it.quantity;
    }
    byClient.set(o.client_id, { id: o.client_id, name, count: 1, lastAt: o.created_at, quantities });
  }
  return [...byClient.values()]
    .sort((a, b) => b.count - a.count || b.lastAt.localeCompare(a.lastAt))
    .slice(0, 8);
}
