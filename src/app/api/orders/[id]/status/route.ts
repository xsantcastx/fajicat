import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const PAID = new Set(["paid", "shipped", "delivered"]);

/**
 * Says only whether an order has been paid. The cart page asks this for the
 * order whose payment was pending, so it stops offering the saved cart back
 * once that payment has gone through. The id is the order's own random UUID
 * and nothing else about the order is returned.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || !isSupabaseConfigured()) {
    return NextResponse.json({ paid: false });
  }
  const { data } = await createAdminClient()
    .from("orders")
    .select("status")
    .eq("id", id)
    .maybeSingle();
  return NextResponse.json(
    { paid: PAID.has(String(data?.status ?? "")) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
