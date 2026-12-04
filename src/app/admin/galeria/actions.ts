"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { syncInstagram } from "@/lib/instagram";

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

const STATUSES = ["pending", "approved", "hidden"] as const;
type Status = (typeof STATUSES)[number];

function back(tab: string, key: "saved" | "error", msg: string): never {
  redirect(`/admin/galeria?tab=${tab}&${key}=${encodeURIComponent(msg)}`);
}

/** Approve / hide / send back to pending. Idempotent, so double taps are harmless. */
export async function setMediaStatusAction(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as Status;
  const tab = String(formData.get("tab") ?? "pending");
  if (!id || !STATUSES.includes(status)) back(tab, "error", "Acción no válida.");

  const { error } = await supabase.from("instagram_media").update({ status }).eq("id", id);
  if (error) back(tab, "error", "No se pudo guardar. Intenta de nuevo.");

  revalidatePath("/galeria");
  revalidatePath("/admin/galeria");
}

/** Approve every pending item at once. */
export async function approveAllAction() {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("instagram_media")
    .update({ status: "approved" })
    .eq("status", "pending");
  if (error) back("pending", "error", "No se pudo guardar. Intenta de nuevo.");
  revalidatePath("/galeria");
  back("approved", "saved", "Todo lo pendiente quedó publicado.");
}

export async function syncNowAction() {
  await requireAdmin();
  let msg: string;
  try {
    const r = await syncInstagram();
    msg =
      r.added === 0
        ? "No hay publicaciones nuevas."
        : `${r.added} nuevas para revisar.${r.remaining ? ` Quedan ${r.remaining}; vuelve a sincronizar.` : ""}`;
    if (r.failed) msg += ` ${r.failed} no se pudieron copiar.`;
  } catch (e) {
    back("pending", "error", e instanceof Error ? e.message : "No se pudo sincronizar.");
  }
  revalidatePath("/admin/galeria");
  back("pending", "saved", msg);
}

/** Forget the token (does not delete already-copied media). */
export async function disconnectAction() {
  await requireAdmin();
  await createAdminClient().from("instagram_account").delete().eq("id", 1);
  back("pending", "saved", "Instagram desconectado.");
}
