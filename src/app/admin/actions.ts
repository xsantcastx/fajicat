"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** Redirect to `path` with a Spanish error message. */
function fail(path: string, message: string): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}error=${encodeURIComponent(message)}`);
}

/** Storefront pages that show products; refresh them after any catalog change. */
function revalidateStore() {
  revalidatePath("/");
  revalidatePath("/productos");
  revalidatePath("/productos/[slug]", "page");
}

const UNIQUE_VIOLATION = "23505";
const PRODUCT_BUCKET_MARKER = "/products/";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") redirect("/");
  return supabase;
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function createProduct(formData: FormData) {
  const supabase = await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim() || slugify(name);
  const description = String(formData.get("description") ?? "");
  const base_price = Number(formData.get("base_price") ?? 0);
  const category_id = String(formData.get("category_id") ?? "") || null;
  const status = String(formData.get("status") ?? "draft");

  const { data, error } = await supabase
    .from("products")
    .insert({ name, slug, description, base_price, category_id, status })
    .select("id")
    .single();
  if (error || !data) {
    fail(
      "/admin/productos/nuevo",
      error?.code === UNIQUE_VIOLATION
        ? "Ya existe un producto con ese nombre o slug."
        : (error?.message ?? "No se pudo crear"),
    );
  }
  revalidatePath("/admin/productos");
  revalidateStore();
  redirect(`/admin/productos/${data.id}`);
}

export async function updateProduct(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "");
  const base_price = Number(formData.get("base_price") ?? 0);
  const category_id = String(formData.get("category_id") ?? "") || null;
  const status = String(formData.get("status") ?? "draft");
  const featured = formData.get("featured") === "on";
  const page = `/admin/productos/${id}`;

  const { error } = await supabase
    .from("products")
    .update({ name, description, base_price, category_id, status, featured })
    .eq("id", id);
  if (error) fail(page, error.message);
  revalidatePath(page);
  revalidatePath("/admin/productos");
  revalidateStore();
  redirect(`${page}?saved=1`);
}

/** Storage paths (inside the "products" bucket) for every image of a product. */
async function productImagePaths(supabase: Supabase, productId: string) {
  const paths = new Set<string>();
  const { data: imgs } = await supabase
    .from("product_images")
    .select("url")
    .eq("product_id", productId);
  for (const { url } of (imgs ?? []) as { url: string }[]) {
    const idx = url.indexOf(PRODUCT_BUCKET_MARKER);
    if (idx !== -1) paths.add(url.slice(idx + PRODUCT_BUCKET_MARKER.length));
  }
  // Uploads live under `<productId>/…`; also catch files with no DB row.
  const { data: files } = await supabase.storage
    .from("products")
    .list(productId, { limit: 1000 });
  for (const f of files ?? []) paths.add(`${productId}/${f.name}`);
  return [...paths];
}

export async function deleteProduct(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const page = `/admin/productos/${id}`;
  const paths = await productImagePaths(supabase, id);

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) fail(page, error.message);

  let storageError: string | null = null;
  if (paths.length > 0) {
    const { error: rmErr } = await supabase.storage.from("products").remove(paths);
    if (rmErr) storageError = rmErr.message;
  }
  revalidatePath("/admin/productos");
  revalidateStore();
  if (storageError) {
    fail(
      "/admin/productos",
      `El producto se eliminó, pero no se pudieron borrar sus imágenes: ${storageError}`,
    );
  }
  redirect("/admin/productos?deleted=1");
}

export async function addVariant(formData: FormData) {
  const supabase = await requireAdmin();
  const product_id = String(formData.get("product_id") ?? "");
  const size = String(formData.get("size") ?? "").trim();
  const priceRaw = String(formData.get("price") ?? "");
  const price = priceRaw === "" ? null : Number(priceRaw);
  const stock_qty = Number(formData.get("stock_qty") ?? 0);
  const page = `/admin/productos/${product_id}`;
  if (!size) fail(page, "Escribe la talla (por ejemplo M).");
  const { error } = await supabase
    .from("product_variants")
    .insert({ product_id, size, price, stock_qty });
  if (error) {
    fail(
      page,
      error.code === UNIQUE_VIOLATION
        ? `La talla ${size} ya existe en este producto. Edítala en la lista.`
        : error.message,
    );
  }
  revalidatePath(page);
  revalidateStore();
  redirect(`${page}?saved=1`);
}

export async function updateVariant(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const product_id = String(formData.get("product_id") ?? "");
  const priceRaw = String(formData.get("price") ?? "");
  const price = priceRaw === "" ? null : Number(priceRaw);
  const stock_qty = Number(formData.get("stock_qty") ?? 0);
  const page = `/admin/productos/${product_id}`;
  const { error } = await supabase
    .from("product_variants")
    .update({ price, stock_qty })
    .eq("id", id);
  if (error) fail(page, error.message);
  revalidatePath(page);
  revalidateStore();
  redirect(`${page}?saved=1`);
}

export async function deleteVariant(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const product_id = String(formData.get("product_id") ?? "");
  const page = `/admin/productos/${product_id}`;
  const { error } = await supabase.from("product_variants").delete().eq("id", id);
  if (error) fail(page, error.message);
  revalidatePath(page);
  revalidateStore();
  redirect(`${page}?saved=1`);
}

const ORDER_STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"];

export async function updateOrderStatus(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const page = `/admin/pedidos/${id}`;
  if (!ORDER_STATUSES.includes(status)) fail(page, "Estado no válido.");
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) fail(page, error.message);
  revalidatePath(page);
  revalidatePath("/admin/pedidos");
  revalidatePath("/admin");
  redirect(`${page}?saved=1`);
}

type ActionResult = { error?: string };

/** Called from the browser (ImageManager) after the file is uploaded. */
export async function addProductImage(
  productId: string,
  url: string,
): Promise<ActionResult> {
  const supabase = await requireAdmin();
  // New image goes last: position = current image count.
  const { count } = await supabase
    .from("product_images")
    .select("*", { count: "exact", head: true })
    .eq("product_id", productId);
  const { error } = await supabase
    .from("product_images")
    .insert({ product_id: productId, url, position: count ?? 0 });
  if (error) return { error: error.message };
  revalidatePath(`/admin/productos/${productId}`);
  revalidateStore();
  return {};
}

export async function deleteProductImage(
  imageId: string,
  url: string,
  productId: string,
): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("product_images").delete().eq("id", imageId);
  if (error) return { error: error.message };
  const idx = url.indexOf(PRODUCT_BUCKET_MARKER);
  if (idx !== -1) {
    const { error: rmErr } = await supabase.storage
      .from("products")
      .remove([url.slice(idx + PRODUCT_BUCKET_MARKER.length)]);
    if (rmErr) return { error: `La imagen se quitó, pero el archivo no se borró: ${rmErr.message}` };
  }
  revalidatePath(`/admin/productos/${productId}`);
  revalidateStore();
  return {};
}

// ----- Clients (B2B/manual invoices) -----

/** Same-site /admin path only (blocks open redirects like //evil.com). */
function safeAdminPath(raw: string): string | null {
  return raw.startsWith("/admin/") && !raw.startsWith("//") && !raw.includes("\\")
    ? raw
    : null;
}

export async function createClientAction(formData: FormData) {
  const supabase = await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const next = safeAdminPath(String(formData.get("next") ?? ""));
  const back = next
    ? `/admin/clientes/nuevo?next=${encodeURIComponent(next)}`
    : "/admin/clientes/nuevo";
  if (!name) fail(back, "El nombre es obligatorio");
  // Reject duplicate names (case-insensitive) so the same client isn't
  // created twice by accident (e.g., double-click on the submit button).
  const { data: existing } = await supabase
    .from("clients")
    .select("id")
    .ilike("name", name)
    .limit(1);
  if (existing && existing.length > 0) {
    fail(
      back,
      `Ya existe un cliente llamado "${name}". Edítalo desde la lista o usa un nombre distinto.`,
    );
  }
  const phone = String(formData.get("phone") ?? "") || null;
  const email = String(formData.get("email") ?? "") || null;
  const address = String(formData.get("address") ?? "") || null;
  const notes = String(formData.get("notes") ?? "") || null;

  const { data: created, error } = await supabase
    .from("clients")
    .insert({ name, phone, email, address, notes })
    .select("id")
    .single();
  if (error || !created) fail(back, error?.message ?? "No se pudo crear el cliente");
  revalidatePath("/admin/clientes");
  // Came from "Crear cliente" inside another form: return there with the new
  // client preselected.
  if (next) redirect(`${next}${next.includes("?") ? "&" : "?"}client=${created.id}`);
  redirect(`/admin/clientes?created=${encodeURIComponent(name)}`);
}

export async function updateClientAction(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/clientes");
  const name = String(formData.get("name") ?? "").trim();
  if (!name) {
    redirect(
      `/admin/clientes/${id}?error=${encodeURIComponent("El nombre es obligatorio")}`,
    );
  }
  // Block renaming to match a different client's name.
  const { data: clash } = await supabase
    .from("clients")
    .select("id")
    .ilike("name", name)
    .neq("id", id)
    .limit(1);
  if (clash && clash.length > 0) {
    redirect(
      `/admin/clientes/${id}?error=${encodeURIComponent(`Ya existe otro cliente llamado "${name}".`)}`,
    );
  }
  const phone = String(formData.get("phone") ?? "") || null;
  const email = String(formData.get("email") ?? "") || null;
  const address = String(formData.get("address") ?? "") || null;
  const notes = String(formData.get("notes") ?? "") || null;
  const prices: Record<string, number> = {};
  for (const size of INVOICE_SIZES) {
    const n = Math.round(Number(String(formData.get(`price_${size}`) ?? "").replace(/[^\d]/g, "")));
    if (n > 0) prices[size] = n;
  }

  const { error } = await supabase
    .from("clients")
    .update({ name, phone, email, address, notes, prices })
    .eq("id", id);
  if (error) {
    redirect(
      `/admin/clientes/${id}?error=${encodeURIComponent(error.message)}`,
    );
  }
  revalidatePath("/admin/clientes");
  revalidatePath(`/admin/clientes/${id}`);
  redirect(`/admin/clientes/${id}?saved=1`);
}

export async function deleteClientAction(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) {
    // Past orders for this client survive (client_id is set to null by FK).
    await supabase.from("clients").delete().eq("id", id);
  }
  revalidatePath("/admin/clientes");
  redirect("/admin/clientes?deleted=1");
}

// ----- Invoices (admin-created orders for stored clients) -----

const INVOICE_SIZES = ["XS", "S", "M", "L", "XL"] as const;
const INVOICE_PRICES: Record<string, number> = {
  XS: 20000,
  S: 21000,
  M: 21000,
  L: 23000,
  XL: 27000,
};

type VariantRow = { id: string; size: string; price: number | string | null };

type InvoiceItem = {
  variant_id: string;
  product_name: string;
  size: string;
  unit_price: number;
  quantity: number;
  line_total: number;
};

/** Reads qty_<SIZE> fields and prices them from the real variant prices. */
type BuiltInvoice =
  | { error: string }
  | {
      error?: undefined;
      items: InvoiceItem[];
      subtotal: number;
      total: number;
      promo_total: number | null;
    };

async function buildInvoiceItems(
  supabase: Supabase,
  formData: FormData,
): Promise<BuiltInvoice> {
  const { data: product } = await supabase
    .from("products")
    .select("id, name, variants:product_variants(id, size, price)")
    .eq("slug", "faja-postquirurgica")
    .maybeSingle();
  if (!product) return { error: "Producto no encontrado" };
  const variants = (product.variants ?? []) as VariantRow[];

  // Wholesale prices agreed with this client override the catalog price.
  const clientId = String(formData.get("client_id") ?? "");
  let clientPrices: Record<string, number> = {};
  if (clientId) {
    const { data: c } = await supabase.from("clients").select("prices").eq("id", clientId).maybeSingle();
    clientPrices = (c?.prices ?? {}) as Record<string, number>;
  }

  const items: InvoiceItem[] = [];
  let subtotal = 0;
  for (const size of INVOICE_SIZES) {
    const qty = Math.max(0, Math.floor(Number(formData.get(`qty_${size}`) ?? 0)) || 0);
    if (qty <= 0) continue;
    const v = variants.find((x) => x.size === size);
    if (!v) continue;
    const unit_price =
      Number(clientPrices[size]) > 0
        ? Number(clientPrices[size])
        : v.price != null
          ? Number(v.price)
          : INVOICE_PRICES[size];
    const line_total = unit_price * qty;
    subtotal += line_total;
    items.push({
      variant_id: v.id,
      product_name: product.name,
      size,
      unit_price,
      quantity: qty,
      line_total,
    });
  }
  if (items.length === 0) return { error: "Agrega al menos una talla" };

  const totalRaw = String(formData.get("total") ?? "").trim();
  const total = totalRaw === "" ? subtotal : Number(totalRaw);
  if (!Number.isFinite(total) || total < 0) return { error: "Total no válido" };
  return { items, subtotal, total, promo_total: total !== subtotal ? total : null };
}

/** Invoice date is a calendar day in Bogota; store it at noon local time. */
function invoiceDate(dateStr: string): string | null {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? new Date(`${dateStr}T12:00:00-05:00`).toISOString()
    : null;
}

export async function createInvoice(formData: FormData) {
  const supabase = await requireAdmin();
  const back = "/admin/facturas/nueva";

  const client_id = String(formData.get("client_id") ?? "");
  if (!client_id) fail(back, "Selecciona un cliente");

  const built = await buildInvoiceItems(supabase, formData);
  if (built.error !== undefined) fail(back, built.error);
  const { items, subtotal, total, promo_total } = built;

  // Copy client contact info to the order snapshot (so the invoice still
  // renders correctly even if the client record is edited/deleted later).
  const { data: client } = await supabase
    .from("clients")
    .select("name, phone, email")
    .eq("id", client_id)
    .maybeSingle();

  const dateStr = String(formData.get("date") ?? "");
  const notes = String(formData.get("notes") ?? "") || null;
  const paid = formData.get("paid") === "on";

  // Server-side duplicate guard (no migration needed). `created_at` can be
  // overridden by the chosen invoice date, but `updated_at` is set by a DB
  // trigger/default to the real write time, so it is a reliable "just created"
  // marker. A double submit produces an order for the same client with the same
  // total and the same lines within seconds; if one exists from the last 2
  // minutes, send the user to it instead of creating a second invoice.
  const since = new Date(Date.now() - 2 * 60_000).toISOString();
  const { data: recent } = await supabase
    .from("orders")
    .select("id, items:order_items(size, quantity)")
    .eq("client_id", client_id)
    .eq("total", total)
    .is("payment_provider", null)
    .gte("updated_at", since);
  const signature = (rows: { size: string | null; quantity: number }[]) =>
    rows
      .map((r) => `${r.size}:${r.quantity}`)
      .sort()
      .join("|");
  const wanted = signature(items);
  const dup = (recent ?? []).find(
    (o) => signature((o.items ?? []) as { size: string | null; quantity: number }[]) === wanted,
  );
  if (dup) redirect(`/admin/pedidos/${dup.id}/factura`);

  const orderPayload: Record<string, unknown> = {
    client_id,
    status: paid ? "paid" : "pending",
    channel: "web",
    subtotal,
    shipping: 0,
    total,
    promo_total,
    currency: "COP",
    contact_name: client?.name ?? null,
    contact_phone: client?.phone ?? null,
    contact_email: client?.email ?? null,
    notes,
  };
  const createdAt = invoiceDate(dateStr);
  if (createdAt) orderPayload.created_at = createdAt;

  const { data: order, error: oErr } = await supabase
    .from("orders")
    .insert(orderPayload)
    .select("id")
    .single();
  if (oErr || !order) fail(back, oErr?.message ?? "No se pudo crear la factura");

  const { error: iErr } = await supabase
    .from("order_items")
    .insert(items.map((it) => ({ ...it, order_id: order.id })));
  if (iErr) {
    // Don't leave an invoice without lines behind.
    await supabase.from("orders").delete().eq("id", order.id);
    fail(back, `No se pudo guardar las tallas: ${iErr.message}`);
  }

  revalidatePath("/admin/pedidos");
  revalidatePath("/admin");
  redirect(`/admin/pedidos/${order.id}/factura`);
}

export async function updateInvoice(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("order_id") ?? "");
  if (!id) redirect("/admin/pedidos");
  const back = `/admin/pedidos/${id}/editar`;

  // Only manual invoices are editable (not storefront / MercadoPago orders).
  const { data: existing, error: eErr } = await supabase
    .from("orders")
    .select("client_id, payment_provider, status")
    .eq("id", id)
    .maybeSingle();
  if (eErr || !existing) fail(`/admin/pedidos/${id}`, eErr?.message ?? "Pedido no encontrado");
  if (!existing.client_id || existing.payment_provider) {
    fail(`/admin/pedidos/${id}`, "Solo las facturas manuales se pueden editar.");
  }

  const client_id = String(formData.get("client_id") ?? "");
  if (!client_id) fail(back, "Selecciona un cliente");

  const built = await buildInvoiceItems(supabase, formData);
  if (built.error !== undefined) fail(back, built.error);
  const { items, subtotal, total, promo_total } = built;

  const { data: client } = await supabase
    .from("clients")
    .select("name, phone, email")
    .eq("id", client_id)
    .maybeSingle();

  const dateStr = String(formData.get("date") ?? "");
  const notes = String(formData.get("notes") ?? "") || null;

  const orderPayload: Record<string, unknown> = {
    client_id,
    subtotal,
    shipping: 0,
    total,
    promo_total,
    contact_name: client?.name ?? null,
    contact_phone: client?.phone ?? null,
    contact_email: client?.email ?? null,
    notes,
  };
  // The paid checkbox only applies while the order is pending/paid; later
  // states (shipped, delivered, cancelled) are left alone.
  if (existing.status === "pending" || existing.status === "paid") {
    orderPayload.status = formData.get("paid") === "on" ? "paid" : "pending";
  }
  const createdAt = invoiceDate(dateStr);
  if (createdAt) orderPayload.created_at = createdAt;

  // Replace the lines with rollback: keep the old rows so a failed insert
  // never leaves the invoice empty.
  const { data: oldItems, error: oldErr } = await supabase
    .from("order_items")
    .select("variant_id, product_name, size, unit_price, quantity, line_total")
    .eq("order_id", id);
  if (oldErr) fail(back, oldErr.message);
  const restore = async () => {
    if (oldItems && oldItems.length > 0) {
      await supabase
        .from("order_items")
        .insert(oldItems.map((it) => ({ ...it, order_id: id })));
    }
  };

  const { error: dErr } = await supabase.from("order_items").delete().eq("order_id", id);
  if (dErr) fail(back, dErr.message);

  const { error: iErr } = await supabase
    .from("order_items")
    .insert(items.map((it) => ({ ...it, order_id: id })));
  if (iErr) {
    await restore();
    fail(back, `No se pudo guardar las tallas: ${iErr.message}`);
  }

  const { error: oErr } = await supabase.from("orders").update(orderPayload).eq("id", id);
  if (oErr) {
    await supabase.from("order_items").delete().eq("order_id", id);
    await restore();
    fail(back, oErr.message);
  }

  revalidatePath("/admin/pedidos");
  revalidatePath("/admin");
  revalidatePath(`/admin/pedidos/${id}`);
  revalidatePath(`/admin/pedidos/${id}/factura`);
  redirect(`/admin/pedidos/${id}?saved=1`);
}

export async function deleteOrderAction(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) {
    // order_items cascade-delete via the FK in 0001_init.sql.
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) fail(`/admin/pedidos/${id}`, error.message);
  }
  revalidatePath("/admin/pedidos");
  revalidatePath("/admin");
  redirect("/admin/pedidos?deleted=1");
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Bulk delete from the orders table (checkbox selection). */
export async function deleteOrdersAction(formData: FormData) {
  const supabase = await requireAdmin();
  const rawBack = String(formData.get("back") ?? "");
  const back = rawBack.startsWith("/admin/pedidos") ? rawBack : "/admin/pedidos";
  const ids = [...new Set(formData.getAll("ids").map(String))]
    .filter((id) => UUID_RE.test(id))
    .slice(0, 200);
  if (ids.length === 0) fail(back, "No seleccionaste pedidos");

  // order_items cascade-delete via the FK in 0001_init.sql.
  const { error } = await supabase.from("orders").delete().in("id", ids);
  if (error) fail(back, error.message);

  revalidatePath("/admin/pedidos");
  revalidatePath("/admin");
  const u = new URL(back, "http://x");
  u.searchParams.delete("error");
  u.searchParams.set("deleted", String(ids.length));
  redirect(`${u.pathname}${u.search}`);
}

/** Estado de cuenta: mark every pending invoice of a client as paid. */
export async function markClientInvoicesPaidAction(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("client_id") ?? "");
  if (!UUID_RE.test(id)) redirect("/admin/clientes");
  const { error } = await supabase
    .from("orders")
    .update({ status: "paid" })
    .eq("client_id", id)
    .eq("status", "pending");
  if (error) fail(`/admin/clientes/${id}`, error.message);
  revalidatePath(`/admin/clientes/${id}`);
  revalidatePath("/admin/pedidos");
  revalidatePath("/admin");
  redirect(`/admin/clientes/${id}?paid=1`);
}
