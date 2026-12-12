import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PrintButton } from "@/components/admin/PrintButton";
import { ShareInvoiceButton } from "@/components/admin/ShareInvoiceButton";
import { SendInvoiceButton } from "@/components/admin/SendInvoiceButton";
import { InvoicePreview } from "@/components/admin/InvoicePreview";
import { ButtonAnchor, PageHeader } from "@/components/ui";
import { INVOICE_ISSUER, formatCOP, loadInvoice } from "@/lib/invoice";

export const metadata = { title: "Factura" };

export const dynamic = "force-dynamic";

// Scoped to .factura-page so it doesn't leak into the admin layout.
const styles = `
@page { size: A4; margin: 0; }

.factura-page,
.factura-page * { box-sizing: border-box; margin: 0; padding: 0; }

.factura-page {
  width: 210mm;
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  color: #1a1a1a;
  background: #fff;
  min-height: 297mm;
  margin: 0 auto;
  position: relative;
  padding: 24mm 22mm 32mm 22mm;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}

/* Decorative corners */
.factura-page .corner-tl { position: absolute; top: 0; left: 0; width: 14mm; height: 14mm; background: #F39C2D; }
.factura-page .corner-tl-tab { position: absolute; top: 14mm; left: 0; width: 4mm; height: 14mm; background: #F39C2D; }
.factura-page .corner-tr { position: absolute; top: 4mm; right: 0; width: 42mm; height: 16mm; background: #8BC34A; }

/* Footer */
.factura-page .footer-bar { position: absolute; bottom: 6mm; left: 0; right: 0; height: 5mm; background: #8BC34A; }
.factura-page .mtn-orange { position: absolute; bottom: 6mm; left: 0; width: 30mm; height: 16mm; background: #F39C2D; border-top-right-radius: 100% 100%; border-top-left-radius: 50% 100%; }
.factura-page .mtn-black { position: absolute; bottom: 6mm; left: 16mm; width: 34mm; height: 20mm; background: #2B2B2B; border-top-right-radius: 100% 100%; border-top-left-radius: 60% 100%; }

/* Header */
.factura-page header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10mm; position: relative; z-index: 2; }
.factura-page .brand { font-size: 44pt; font-weight: 900; letter-spacing: -1.5px; line-height: 1; color: #111; }
.factura-page .tagline { text-align: center; font-weight: 700; font-size: 11pt; margin-top: 8mm; margin-right: 48mm; line-height: 1.3; }

.factura-page hr.divider { border: none; border-top: 2px solid #B8B8B8; margin: 2mm 0 7mm 0; }

/* Title */
.factura-page .title-block { text-align: center; margin-bottom: 6mm; }
.factura-page .title-block h2 { font-size: 16pt; font-weight: 800; margin-bottom: 3mm; }
.factura-page .title-block .sub { font-size: 10pt; font-weight: 700; letter-spacing: 1.5px; }

/* Meta */
.factura-page .meta { display: flex; justify-content: space-between; font-size: 10pt; margin-bottom: 7mm; }
.factura-page .meta .left p { line-height: 1.55; }
.factura-page .meta .right { text-align: right; }
.factura-page .meta .right .line { display: inline-block; width: 18mm; height: 2px; background: #888; margin-bottom: 8mm; }

/* Items table */
.factura-page table.items { width: 100%; border-collapse: collapse; margin-bottom: 0; }
.factura-page table.items thead th { background: #3A3A3A; color: #fff; text-align: left; padding: 4.5mm 6mm; font-size: 10.5pt; font-weight: 700; letter-spacing: 1px; }
.factura-page table.items thead th:nth-child(2),
.factura-page table.items thead th:nth-child(3),
.factura-page table.items thead th:nth-child(4) { text-align: center; }
.factura-page table.items tbody td { padding: 5mm 6mm; font-size: 10.5pt; border-bottom: 1px solid #DADADA; border-left: 1px solid #DADADA; }
.factura-page table.items tbody td:last-child { border-right: 1px solid #DADADA; }
.factura-page table.items tbody td:nth-child(2),
.factura-page table.items tbody td:nth-child(3),
.factura-page table.items tbody td:nth-child(4) { text-align: center; }

/* Summary */
.factura-page .summary { display: flex; justify-content: space-between; margin-top: 8mm; align-items: flex-start; }
.factura-page .pay { font-size: 10pt; line-height: 1.7; max-width: 90mm; }
.factura-page .pay h3 { font-size: 14pt; font-weight: 800; margin-bottom: 4mm; }
.factura-page .totals { width: 75mm; }
.factura-page .totals .row { border: 1px solid #B8B8B8; padding: 4.5mm 6mm; font-weight: 800; font-size: 12pt; }
.factura-page .totals .row + .row { border-top: none; }

/* Logo bottom-right */
.factura-page .logo-wrap { position: absolute; bottom: 22mm; right: 18mm; width: 58mm; z-index: 3; }
.factura-page .logo-wrap img { width: 100%; height: auto; display: block; mix-blend-mode: multiply; }

@media print {
  .factura-page { box-shadow: none; height: 297mm; min-height: 0; overflow: hidden; break-after: avoid; }
  .factura-zoom { zoom: 1 !important; }
}
`;

export default async function FacturaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const inv = await loadInvoice(supabase, id);
  if (!inv) notFound();

  const pdfHref = `/admin/pedidos/${id}/factura/pdf`;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <div className="print:hidden">
        <PageHeader
          back={{ href: `/admin/pedidos/${id}`, label: "Pedido" }}
          title="Cuenta de cobro"
          description={`${inv.clientName} · ${inv.date} · ${formatCOP(inv.total)}`}
        />

        {/* Actions: full-width stack on phones, row on desktop */}
        <div className="mb-6 grid gap-2 sm:flex sm:flex-wrap sm:items-start">
          <ButtonAnchor href={`${pdfHref}?download=1`} download block size="lg">
            <DownloadIcon /> Descargar PDF
          </ButtonAnchor>
          <ButtonAnchor
            href={pdfHref}
            target="_blank"
            rel="noopener"
            variant="secondary"
            block
            size="lg"
          >
            Ver PDF
          </ButtonAnchor>
          <ShareInvoiceButton
            orderId={id}
            clientName={inv.clientName}
            clientPhone={inv.clientPhone}
            total={formatCOP(inv.total)}
            date={inv.date}
          />
          <SendInvoiceButton
            orderId={id}
            clientId={inv.clientId}
            to={inv.clientEmail ?? ""}
            customer={inv.clientName}
            date={inv.date}
            items={
              inv.rows
                .filter((r) => r.quantity > 0)
                .map(
                  (r) =>
                    `${r.quantity} × ${r.label} — ${formatCOP(r.line_total)}`,
                )
                .join("\n") || "—"
            }
            subtotal={formatCOP(inv.subtotal)}
            total={formatCOP(inv.total)}
            total_label={inv.totalLabel}
          />
          <div className="hidden sm:block">
            <PrintButton />
          </div>
        </div>
      </div>

      <InvoicePreview>
        <div className="factura-page">
          <div className="corner-tl"></div>
          <div className="corner-tl-tab"></div>
          <div className="corner-tr"></div>

          <header>
            <div className="brand">FAJICAT</div>
            <div className="tagline">
              Comodidad para tu
              <br />
              mascota
            </div>
          </header>

          <hr className="divider" />

          <div className="title-block">
            <h2>{inv.clientName}</h2>
            <div className="sub">CUENTA DE COBRO</div>
          </div>

          <div className="meta">
            <div className="left">
              <p>{INVOICE_ISSUER.phone}</p>
              <p>{INVOICE_ISSUER.email}</p>
              <p>{INVOICE_ISSUER.city}</p>
            </div>
            <div className="right">
              <span className="line"></span>
              <br />
              Fecha: {inv.date}
            </div>
          </div>

          <table className="items">
            <thead>
              <tr>
                <th>TALLAS</th>
                <th>CANTIDAD</th>
                <th>PRECIO</th>
                <th>TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {inv.rows.map((r) => (
                <tr key={r.size}>
                  <td>{r.label}</td>
                  <td>{r.quantity}</td>
                  <td>{formatCOP(r.unit_price)}</td>
                  <td>{r.line_total === 0 ? "$0" : formatCOP(r.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="summary">
            <div className="pay">
              <h3>Métodos de pago</h3>
              <p>{INVOICE_ISSUER.bank}</p>
              <p>{INVOICE_ISSUER.account}</p>
            </div>
            <div className="totals">
              <div className="row">Subtotal: {formatCOP(inv.subtotal)}</div>
              {inv.shipping > 0 && (
                <div className="row">Envío: {formatCOP(inv.shipping)}</div>
              )}
              <div className="row">
                {inv.totalLabel}: {formatCOP(inv.total)}
              </div>
            </div>
          </div>

          <div className="logo-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.jpg" alt="Fajicat" />
          </div>

          <div className="mtn-orange"></div>
          <div className="mtn-black"></div>
          <div className="footer-bar"></div>
        </div>
      </InvoicePreview>
    </>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.69L6.28 8.47a.75.75 0 1 0-1.06 1.06l4.25 4.25a.75.75 0 0 0 1.06 0l4.25-4.25a.75.75 0 1 0-1.06-1.06l-2.97 2.97V2.75Z" />
      <path d="M3.5 13.75a.75.75 0 0 0-1.5 0v2.5A1.75 1.75 0 0 0 3.75 18h12.5A1.75 1.75 0 0 0 18 16.25v-2.5a.75.75 0 0 0-1.5 0v2.5a.25.25 0 0 1-.25.25H3.75a.25.25 0 0 1-.25-.25v-2.5Z" />
    </svg>
  );
}
