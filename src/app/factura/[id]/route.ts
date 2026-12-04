import { createAdminClient } from "@/lib/supabase/admin";
import { loadInvoice } from "@/lib/invoice";
import { verifyInvoice } from "@/lib/invoiceLink";
import { invoicePdfResponse } from "@/lib/invoiceResponse";

export const dynamic = "force-dynamic";

// GET /factura/:id?t=<signature>[&download=1]
// Public, signed link to a cuenta de cobro PDF (sent by email / WhatsApp).
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = new URL(request.url).searchParams.get("t");
  if (!verifyInvoice(id, token))
    return new Response("Enlace no válido", { status: 404 });

  const invoice = await loadInvoice(createAdminClient(), id);
  if (!invoice) return new Response("Factura no encontrada", { status: 404 });
  return invoicePdfResponse(request, invoice);
}
