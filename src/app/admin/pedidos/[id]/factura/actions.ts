"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { invoicePublicPath } from "@/lib/invoiceLink";

/** Absolute signed link to an order's invoice PDF. Admins only. */
export async function getInvoiceLinkAction(orderId: string): Promise<string> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("No autorizado");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") throw new Error("No autorizado");

  // Use the host the admin is on (works on previews); fall back to the site URL.
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  const base = host
    ? `${proto}://${host}`
    : (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");
  return base + invoicePublicPath(orderId);
}
