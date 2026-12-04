import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@/lib/supabase/server";
import { loadInvoice, invoiceFileName } from "@/lib/invoice";
import { renderInvoicePdf } from "@/lib/invoicePdf";

export const dynamic = "force-dynamic";

async function loadLogo(request: Request): Promise<Uint8Array | null> {
  try {
    return new Uint8Array(
      await readFile(path.join(process.cwd(), "public", "logo.jpg")),
    );
  } catch {
    // Serverless bundles may not include /public — fetch the static asset.
    try {
      const res = await fetch(new URL("/logo.jpg", request.url));
      return res.ok ? new Uint8Array(await res.arrayBuffer()) : null;
    } catch {
      return null;
    }
  }
}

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

  const pdf = renderInvoicePdf(invoice, await loadLogo(request));
  const download = new URL(request.url).searchParams.has("download");
  const filename = invoiceFileName(invoice);

  return new Response(pdf as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
