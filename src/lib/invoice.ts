import type { SupabaseClient } from "@supabase/supabase-js";

// Business details printed on every cuenta de cobro (HTML + PDF).
export const INVOICE_ISSUER = {
  phone: "Cel 3145602688",
  email: "mariana.rtp@gmail.com",
  city: "Medellín Ant.",
  bank: "Banco: Bancolombia",
  account: "cuenta ahorros # 33126948170",
} as const;

// Canonical talla order + fallback prices (used when a size wasn't ordered).
export const INVOICE_SIZES = ["XS", "S", "M", "L", "XL"] as const;
const CANONICAL_PRICES: Record<string, number> = {
  XS: 20000,
  S: 21000,
  M: 21000,
  L: 23000,
  XL: 27000,
};

type Item = {
  size: string | null;
  quantity: number;
  unit_price: number | string;
  line_total: number | string;
};

export type InvoiceRow = {
  size: string;
  label: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

export type InvoiceData = {
  id: string;
  clientName: string;
  clientEmail: string | null;
  clientPhone: string | null;
  clientId: string | null;
  date: string;
  rows: InvoiceRow[];
  subtotal: number;
  shipping: number;
  /** Final amount to charge (promo total if present, else order total). */
  total: number;
  /** "Total con promo" when a promo changed the amount, else "Total". */
  totalLabel: string;
};

export function formatCOP(n: number): string {
  return "$" + Math.round(n).toLocaleString("es-CO");
}

export function sizeLabel(size: string): string {
  return size === "XL" ? "Talla XL" : `Faja talla ${size}`;
}

/** Loads an order and shapes it as a cuenta de cobro. Returns null if missing. */
export async function loadInvoice(
  supabase: SupabaseClient,
  id: string,
): Promise<InvoiceData | null> {
  const { data: order } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("id", id)
    .maybeSingle();
  if (!order) return null;

  const items = (order.items ?? []) as Item[];
  const date = new Date(order.created_at).toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    timeZone: "America/Bogota",
  });

  // Prefer the saved client's current email over the order snapshot.
  let clientEmail: string | null = order.contact_email ?? null;
  let clientPhone: string | null = order.contact_phone ?? null;
  if (order.client_id) {
    const { data: c } = await supabase
      .from("clients")
      .select("email, phone")
      .eq("id", order.client_id)
      .maybeSingle();
    if (c?.email) clientEmail = c.email;
    if (c?.phone) clientPhone = c.phone;
  }

  const allRows: InvoiceRow[] = INVOICE_SIZES.map((s) => {
    const forSize = items.filter((i) => i.size === s);
    return {
      size: s,
      label: sizeLabel(s),
      quantity: forSize.reduce((sum, i) => sum + i.quantity, 0),
      unit_price: forSize[0]
        ? Number(forSize[0].unit_price)
        : CANONICAL_PRICES[s],
      line_total: forSize.reduce((sum, i) => sum + Number(i.line_total), 0),
    };
  });

  // Only the sizes the client actually ordered (all five only if none were).
  const ordered = allRows.filter((r) => r.quantity > 0);
  const rows = ordered.length ? ordered : allRows;

  const subtotal = rows.reduce((sum, r) => sum + r.line_total, 0);
  const promo = order.promo_total != null ? Number(order.promo_total) : null;
  const hasPromo = promo != null && promo !== subtotal;

  return {
    id: order.id,
    clientName: order.contact_name || `Pedido #${order.id.slice(0, 8)}`,
    clientEmail,
    clientPhone,
    clientId: order.client_id ?? null,
    date,
    rows,
    subtotal,
    shipping: Number(order.shipping ?? 0),
    total: hasPromo ? promo : Number(order.total),
    totalLabel: hasPromo ? "Total con promo" : "Total",
  };
}

/** ASCII-only, filesystem-safe file name for the PDF download. */
export function invoiceFileName(inv: InvoiceData): string {
  const name = inv.clientName
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return `fajicat-cuenta-de-cobro-${name || inv.id.slice(0, 8)}.pdf`;
}

/** Real per-size prices of the faja variants (same product createInvoice uses). */
export async function loadInvoicePrices(
  supabase: SupabaseClient,
): Promise<Record<string, number>> {
  const { data } = await supabase
    .from("products")
    .select("variants:product_variants(size, price)")
    .eq("slug", "faja-postquirurgica")
    .maybeSingle();
  const prices: Record<string, number> = {};
  for (const v of (data?.variants ?? []) as { size: string; price: number | string | null }[]) {
    if (v.price != null) prices[v.size] = Number(v.price);
  }
  return prices;
}
