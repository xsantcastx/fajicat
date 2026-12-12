import { NextResponse } from "next/server";
import { Preference } from "mercadopago";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isMercadoPagoConfigured } from "@/lib/payments";
import { mpClient } from "@/lib/mercadopago";
import { shippingFor } from "@/lib/shipping";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

type ReqItem = { variantId: string; quantity: number };

const MAX_QTY = 20;

/** A repeat of the same checkout inside this window reuses the unpaid order. */
const REUSE_WINDOW_MS = 30 * 60 * 1000;

const text = (v: unknown) => String(v ?? "").trim();

type OrderLine = {
  variant_id: string;
  product_name: string;
  size: string;
  unit_price: number;
  quantity: number;
  line_total: number;
};

/** Order lines as one comparable string, whatever order they come in. */
function linesKey(
  lines: { variant_id: string | null; quantity: number; unit_price: number | string }[],
) {
  return lines
    .map((l) => `${l.variant_id}:${l.quantity}:${Number(l.unit_price)}`)
    .sort()
    .join("|");
}

/**
 * Server-side duplicate guard. A retry after a dropped connection, a second
 * tab or "back" from MercadoPago sends the very same checkout again: same
 * buyer details, same lines, same total. Reuse that unpaid order instead of
 * creating another. Anything that differs (an edited address, a changed cart,
 * another account) is a new order, so a stranger can never alter someone
 * else's. An order MercadoPago has already reported a payment for is never
 * reused: a second payment on it would be a double charge nobody sees.
 */
async function findUnpaidDuplicate(
  admin: ReturnType<typeof createAdminClient>,
  userId: string | null,
  contact: Record<string, string>,
  total: number,
  lines: OrderLine[],
): Promise<string | null> {
  const query = admin
    .from("orders")
    .select(
      "id, contact_name, contact_phone, contact_email, shipping_address, items:order_items(variant_id, quantity, unit_price)",
    )
    .eq("status", "pending")
    .eq("channel", "web")
    .eq("payment_provider", "mercadopago")
    .is("payment_id", null)
    .eq("total", total);
  const { data } = await (userId ? query.eq("user_id", userId) : query.is("user_id", null))
    .gte("created_at", new Date(Date.now() - REUSE_WINDOW_MS).toISOString())
    .order("created_at", { ascending: false })
    .limit(20);

  const want = linesKey(lines);
  type Row = {
    id: string;
    contact_name: string | null;
    contact_phone: string | null;
    contact_email: string | null;
    shipping_address: { city?: string | null; address?: string | null; notes?: string | null } | null;
    items: { variant_id: string | null; quantity: number; unit_price: number | string }[] | null;
  };
  const match = ((data ?? []) as unknown as Row[]).find(
    (o) =>
      text(o.contact_name) === text(contact.name) &&
      text(o.contact_phone) === text(contact.phone) &&
      text(o.contact_email) === text(contact.email) &&
      text(o.shipping_address?.city) === text(contact.city) &&
      text(o.shipping_address?.address) === text(contact.address) &&
      text(o.shipping_address?.notes) === text(contact.notes) &&
      linesKey(o.items ?? []) === want,
  );
  return match?.id ?? null;
}

type ProductRel = { name: string; base_price: number | string; status: string };
type VarRow = {
  id: string;
  size: string;
  price: number | string | null;
  stock_qty: number;
  product: ProductRel | ProductRel[] | null;
};

/** Inserts the pending order and its lines; null if either insert fails. */
async function createOrder(
  admin: ReturnType<typeof createAdminClient>,
  userId: string | null,
  contact: Record<string, string>,
  totals: { subtotal: number; shipping: number; total: number },
  lines: OrderLine[],
): Promise<string | null> {
  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      user_id: userId,
      status: "pending",
      channel: "web",
      ...totals,
      currency: "COP",
      contact_name: contact.name ?? null,
      contact_phone: contact.phone ?? null,
      contact_email: contact.email ?? null,
      shipping_address: {
        city: contact.city ?? null,
        address: contact.address ?? null,
        notes: contact.notes ?? null,
      },
      payment_provider: "mercadopago",
    })
    .select("id")
    .single();

  if (orderError || !order) {
    console.error("[checkout] order insert failed:", orderError);
    return null;
  }

  const { error: itemsError } = await admin
    .from("order_items")
    .insert(lines.map((oi) => ({ ...oi, order_id: order.id })));

  if (itemsError) {
    // Roll back the orphan order so we don't ship a pending row with no lines.
    // Swallow the delete result — even if it fails the row is harmless
    // (status=pending, will be reaped by any cleanup job).
    console.error("[checkout] order_items insert failed:", itemsError);
    await admin.from("orders").delete().eq("id", order.id);
    return null;
  }
  return order.id as string;
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !isMercadoPagoConfigured()) {
    return NextResponse.json(
      { error: "El pago en línea no está disponible." },
      { status: 503 },
    );
  }

  let payload: {
    items?: ReqItem[];
    contact?: Record<string, string>;
    expectedTotal?: number;
  };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  // Aggregate duplicate variantIds; floor + clamp quantities to 1..MAX_QTY.
  const merged = new Map<string, number>();
  for (const ri of rawItems) {
    const id = String(ri?.variantId ?? "");
    if (!id) continue;
    const q = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(ri.quantity)) || 1));
    merged.set(id, Math.min(MAX_QTY, (merged.get(id) ?? 0) + q));
  }
  const reqItems = [...merged].map(([variantId, quantity]) => ({
    variantId,
    quantity,
  }));
  const contact = payload.contact ?? {};
  if (reqItems.length === 0) {
    return NextResponse.json({ error: "El carrito está vacío." }, { status: 400 });
  }

  const admin = createAdminClient();
  const ids = reqItems.map((i) => String(i.variantId));
  const { data, error } = await admin
    .from("product_variants")
    .select("id, size, price, stock_qty, product:products(name, base_price, status)")
    .in("id", ids);

  if (error || !data) {
    return NextResponse.json(
      { error: "No se pudieron validar los productos." },
      { status: 500 },
    );
  }
  const variants = data as unknown as VarRow[];

  const orderItems: OrderLine[] = [];
  let subtotal = 0;
  // Lines the cart can no longer have as asked; the client fits the cart to these.
  const short: { variantId: string; available: number; label: string | null }[] = [];

  for (const ri of reqItems) {
    const v = variants.find((x) => x.id === ri.variantId);
    const qty = ri.quantity;
    if (!v) {
      short.push({ variantId: ri.variantId, available: 0, label: null });
      continue;
    }
    const product = Array.isArray(v.product) ? v.product[0] : v.product;
    if (!product || product.status !== "active") {
      short.push({ variantId: v.id, available: 0, label: product?.name ?? null });
      continue;
    }
    if (v.stock_qty < qty) {
      short.push({
        variantId: v.id,
        available: Math.max(0, v.stock_qty),
        label: `${product.name} talla ${v.size}`,
      });
      continue;
    }
    const unit = v.price == null ? Number(product.base_price) : Number(v.price);
    subtotal += unit * qty;
    orderItems.push({
      variant_id: v.id,
      product_name: product.name,
      size: v.size,
      unit_price: unit,
      quantity: qty,
      line_total: unit * qty,
    });
  }

  if (short.length > 0) {
    const parts = short.map((s) =>
      s.available > 0
        ? `de ${s.label} ${s.available === 1 ? "solo queda 1" : `solo quedan ${s.available}`}`
        : s.label
          ? `${s.label} se agotó`
          : "un producto ya no está disponible",
    );
    // `error` holds the text too: a tab opened before this version shows it as is.
    const message = `Ajustamos tu carrito: ${parts.join("; ")}. Revisa tu pedido antes de pagar.`;
    return NextResponse.json(
      {
        error: message,
        message,
        stock: short.map((s) => ({ variantId: s.variantId, available: s.available })),
      },
      { status: 409 },
    );
  }

  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  // Price drift: the cart was priced from a stale page. Send fresh prices back.
  const expected = Number(payload.expectedTotal);
  if (Number.isFinite(expected) && payload.expectedTotal != null && expected !== total) {
    return NextResponse.json(
      {
        error: "price_changed",
        prices: orderItems.map((oi) => ({
          variantId: oi.variant_id,
          unitPrice: oi.unit_price,
        })),
        subtotal,
        shipping,
        total,
      },
      { status: 409 },
    );
  }

  // Associate the order with the logged-in user, if any.
  let userId: string | null = null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id ?? null;
  } catch {
    userId = null;
  }

  const orderId =
    (await findUnpaidDuplicate(admin, userId, contact, total, orderItems)) ??
    (await createOrder(admin, userId, contact, { subtotal, shipping, total }, orderItems));
  if (!orderId) {
    return NextResponse.json(
      { error: "No se pudo crear el pedido." },
      { status: 500 },
    );
  }

  // MP rejects `auto_return: "approved"` unless every back_url is HTTPS —
  // so we only enable it when SITE is HTTPS (i.e. deployed, not localhost).
  const isHttps = SITE.startsWith("https://");

  try {
    const pref = await new Preference(mpClient()).create({
      body: {
        items: [
          ...orderItems.map((oi, idx) => ({
            id: String(idx),
            title: `${oi.product_name} talla ${oi.size}`,
            quantity: oi.quantity,
            unit_price: oi.unit_price,
            currency_id: "COP",
          })),
          ...(shipping > 0
            ? [
                {
                  id: "shipping",
                  title: "Envío",
                  quantity: 1,
                  unit_price: shipping,
                  currency_id: "COP",
                },
              ]
            : []),
        ],
        external_reference: orderId,
        back_urls: {
          success: `${SITE}/checkout/exito`,
          failure: `${SITE}/checkout/error`,
          pending: `${SITE}/checkout/pendiente`,
        },
        ...(isHttps ? { auto_return: "approved" as const } : {}),
        notification_url: `${SITE}/api/webhooks/mercadopago`,
        payer: {
          name: contact.name || undefined,
          email: contact.email || undefined,
        },
      },
    });

    const url = pref.init_point ?? pref.sandbox_init_point;
    if (!url) {
      console.error("[checkout] MP preference missing init_point", pref);
      return NextResponse.json(
        { error: "No se pudo iniciar el pago." },
        { status: 500 },
      );
    }
    return NextResponse.json({ url, subtotal, shipping, total });
  } catch (err) {
    console.error("[checkout] MP preference create failed:", err);
    return NextResponse.json(
      { error: "No se pudo iniciar el pago." },
      { status: 500 },
    );
  }
}
