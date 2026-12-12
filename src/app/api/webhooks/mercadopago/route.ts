import { NextResponse } from "next/server";
import crypto from "crypto";
import { Payment } from "mercadopago";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isMercadoPagoConfigured } from "@/lib/payments";
import { mpClient } from "@/lib/mercadopago";
import { notifyOwnerOrder } from "@/lib/notify";

// Verifies the x-signature header per MercadoPago's spec.
function verifySignature(request: Request, dataId: string): boolean {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret) {
    // TODO: set MERCADOPAGO_WEBHOOK_SECRET and then reject unsigned requests.
    // Not rejecting yet so a missing secret can't break live payments.
    if (process.env.NODE_ENV === "production") {
      console.error(
        "[mp-webhook] MERCADOPAGO_WEBHOOK_SECRET is NOT set: webhook signatures are not being verified. Anyone can forge payment notifications.",
      );
    }
    return true;
  }

  const signature = request.headers.get("x-signature");
  const requestId = request.headers.get("x-request-id");
  if (!signature) return false;

  const parts = Object.fromEntries(
    signature.split(",").map((p) => {
      const [k, v] = p.split("=");
      return [k?.trim(), v?.trim()];
    }),
  );
  const ts = parts["ts"];
  const v1 = parts["v1"];
  if (!ts || !v1) return false;

  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
  const hmac = crypto
    .createHmac("sha256", secret)
    .update(manifest)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(v1));
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !isMercadoPagoConfigured()) {
    return NextResponse.json({ ok: true });
  }

  const url = new URL(request.url);
  let body: { type?: string; action?: string; data?: { id?: string } } = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const type = url.searchParams.get("type") ?? body.type ?? body.action;
  if (type && !String(type).includes("payment")) {
    return NextResponse.json({ ok: true }); // ignore non-payment events
  }

  const dataId =
    url.searchParams.get("data.id") ??
    url.searchParams.get("id") ??
    body.data?.id ??
    "";
  if (!dataId) return NextResponse.json({ ok: true });

  if (!verifySignature(request, String(dataId))) {
    return new NextResponse("invalid signature", { status: 401 });
  }

  let paymentStatus: string | undefined;
  let orderId: string | null | undefined;
  let paymentId: string | number | undefined;
  let paidAmount: number | undefined;
  try {
    const payment = await new Payment(mpClient()).get({ id: String(dataId) });
    paymentStatus = payment.status;
    orderId = payment.external_reference;
    paymentId = payment.id;
    paidAmount = payment.transaction_amount;
  } catch (err) {
    // Returning non-2xx tells MP to retry — otherwise a transient failure
    // fetching this payment means the order sits pending forever.
    console.error("[mp-webhook] payment.get failed:", err);
    return new NextResponse("payment fetch failed", { status: 500 });
  }

  if (!orderId) return NextResponse.json({ ok: true });

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, status, total, contact_name, contact_phone, payment_id")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) return NextResponse.json({ ok: true });

  // Idempotent: never downgrade an already-paid order.
  if (order.status === "paid") {
    // A second, different approved payment on a paid order is a double charge.
    if (
      paymentStatus === "approved" &&
      paymentId &&
      order.payment_id &&
      String(paymentId) !== String(order.payment_id)
    ) {
      console.error(
        `[mp-webhook] possible double payment for order ${orderId}: already paid with ${order.payment_id}, also approved ${paymentId}. Refund one of them.`,
      );
      await notifyOwnerOrder(
        {
          id: orderId,
          total: Number(order.total),
          contactName: order.contact_name,
          contactPhone: order.contact_phone,
          items: [],
        },
        "con posible doble pago",
        `Este pedido ya estaba pagado (pago ${order.payment_id}) y llegó otro pago aprobado (${paymentId}). Revisa MercadoPago y devuelve uno.`,
      );
    }
    return NextResponse.json({ ok: true });
  }

  const newStatus =
    paymentStatus === "approved"
      ? "paid"
      : paymentStatus === "rejected" || paymentStatus === "cancelled"
        ? "cancelled"
        : "pending";

  const fields = {
    payment_id: paymentId ? String(paymentId) : null,
    payment_status: paymentStatus ?? null,
  };

  if (newStatus !== "paid") {
    // Never touch an order that became paid in the meantime.
    await admin
      .from("orders")
      .update({ status: newStatus, ...fields })
      .eq("id", orderId)
      .neq("status", "paid");
    return NextResponse.json({ ok: true });
  }

  if (Number(paidAmount) !== Number(order.total)) {
    console.error(
      `[mp-webhook] amount mismatch for order ${orderId}: paid ${paidAmount}, expected ${order.total}. Not marking paid.`,
    );
    return NextResponse.json({ ok: true });
  }

  // Atomic transition: only the request that flips the row gets it back, so
  // retries/concurrent webhooks can't double-notify (stock: see 0006 trigger).
  const { data: flipped } = await admin
    .from("orders")
    .update({ status: "paid", ...fields })
    .eq("id", orderId)
    .neq("status", "paid")
    .select("id");

  if (flipped && flipped.length > 0) {
    const { data: items } = await admin
      .from("order_items")
      .select("variant_id, quantity, product_name, size, line_total")
      .eq("order_id", orderId);
    // Stock is subtracted by the trg_orders_stock DB trigger (0006).
    await notifyOwnerOrder(
      {
        id: orderId,
        total: Number(order.total),
        contactName: order.contact_name,
        contactPhone: order.contact_phone,
        items: items ?? [],
      },
      "pagado",
    );
  }

  return NextResponse.json({ ok: true });
}
