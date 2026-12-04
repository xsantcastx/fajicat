import { readFile } from "node:fs/promises";
import path from "node:path";
import { invoiceFileName, type InvoiceData } from "@/lib/invoice";
import { renderInvoicePdf } from "@/lib/invoicePdf";

async function loadLogo(request: Request): Promise<Uint8Array | null> {
  try {
    return new Uint8Array(
      await readFile(path.join(process.cwd(), "public", "logo-pdf.jpg")),
    );
  } catch {
    // Serverless bundles may not include /public — fetch the static asset.
    try {
      const res = await fetch(new URL("/logo-pdf.jpg", request.url));
      return res.ok ? new Uint8Array(await res.arrayBuffer()) : null;
    } catch {
      return null;
    }
  }
}

/** Renders the invoice PDF as a Response (inline, or attachment with ?download). */
export async function invoicePdfResponse(request: Request, invoice: InvoiceData) {
  const pdf = renderInvoicePdf(invoice, await loadLogo(request));
  const download = new URL(request.url).searchParams.has("download");
  return new Response(pdf as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${invoiceFileName(invoice)}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
