import { Alert, PageHeader } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { InvoiceForm } from "@/components/admin/InvoiceForm";
import { createInvoice } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

type Client = { id: string; name: string };

export default async function NuevaFactura({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("clients")
    .select("id, name")
    .order("name");
  const clients = (data ?? []) as Client[];

  return (
    <div className="max-w-2xl">
      <PageHeader
        back={{ href: "/admin/pedidos", label: "Pedidos" }}
        title="Nueva factura"
        description="Las cantidades se calculan solas. Puedes poner un total con promoción."
      />
      {sp.error && <Alert tone="error">{sp.error}</Alert>}
      <InvoiceForm clients={clients} action={createInvoice} />
    </div>
  );
}
