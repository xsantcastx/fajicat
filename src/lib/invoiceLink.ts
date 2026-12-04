import { createHmac, timingSafeEqual } from "node:crypto";

// Signed, unguessable links to a cuenta de cobro PDF, so a client can open it
// from an email or WhatsApp without an account. Server-only (uses a secret).
// Key: INVOICE_LINK_SECRET if set, else derived from the service-role key
// (an HMAC never exposes the key itself). Rotating either revokes old links.
function key() {
  const k =
    process.env.INVOICE_LINK_SECRET ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!k) throw new Error("Falta INVOICE_LINK_SECRET / SUPABASE_SERVICE_ROLE_KEY");
  return k;
}

export function signInvoice(orderId: string) {
  return createHmac("sha256", key())
    .update(`invoice:${orderId}`)
    .digest("base64url");
}

export function verifyInvoice(orderId: string, token: string | null) {
  if (!token) return false;
  const a = Buffer.from(signInvoice(orderId));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Public path (no host) of the signed PDF for an order. */
export function invoicePublicPath(orderId: string) {
  return `/factura/${orderId}?t=${signInvoice(orderId)}`;
}
