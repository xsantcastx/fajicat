import { createClient } from "@/lib/supabase/server";
import { loadInvoice } from "@/lib/invoice";
import { invoicePdfResponse } from "@/lib/invoiceResponse";

export const dynamic = "force-dynamic";

// GET /admin/pedidos/:id/factura/pdf[?download=1]
// Route handlers are NOT covered by the admin layout guard, so check here.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("No autorizado", { status: 401 });
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin")
    return new Response("No autorizado", { status: 403 });

  const invoice = await loadInvoice(supabase, id);
  if (!invoice) return new Response("Factura no encontrada", { status: 404 });
  return invoicePdfResponse(request, invoice);
}
