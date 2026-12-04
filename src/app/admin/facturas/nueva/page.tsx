import { Alert, PageHeader } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { InvoiceForm } from "@/components/admin/InvoiceForm";
import { createInvoice } from "@/app/admin/actions";
import { loadInvoicePrices } from "@/lib/invoice";

export const dynamic = "force-dynamic";

type Client = { id: string; name: string };

export default async function NuevaFactura({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; client?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();
  const [{ data }, prices] = await Promise.all([
    supabase.from("clients").select("id, name").order("name"),
    loadInvoicePrices(supabase),
  ]);
  const clients = (data ?? []) as Client[];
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
        prices={prices}
        defaultClientId={defaultClientId}
        action={createInvoice}
      />
    </div>
  );
}
