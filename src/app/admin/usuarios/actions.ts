"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { listAuthUsers } from "@/lib/users";

const PATH = "/admin/usuarios";

function fail(message: string): never {
  redirect(`${PATH}?error=${encodeURIComponent(message)}`);
}

/** Signed-in admin's id. Role changes go through the service role, so check here. */
async function requireAdminId(): Promise<string> {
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
  return user.id;
}

async function setRoleFor(id: string, role: "admin" | "customer") {
  // Upsert in case the signup trigger never created the profile row.
  const { error } = await createAdminClient()
    .from("profiles")
    .upsert({ id, role }, { onConflict: "id" });
  if (error) fail("No se pudo guardar el cambio. Intenta de nuevo.");
}

export async function setUserRole(formData: FormData) {
  const me = await requireAdminId();
  const id = String(formData.get("id") ?? "");
  const role = String(formData.get("role") ?? "");
  if (!id || (role !== "admin" && role !== "customer")) fail("Solicitud inválida.");
  // Also keeps at least one admin: the one making the change.
  if (id === me && role === "customer") fail("No puedes quitarte tu propio acceso de admin.");

  await setRoleFor(id, role);
  revalidatePath(PATH);
  redirect(`${PATH}?ok=${role === "admin" ? "dado" : "quitado"}`);
}

export async function grantAdminByEmail(formData: FormData) {
  await requireAdminId();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email.includes("@")) fail("Escribe un correo válido.");

  const user = (await listAuthUsers()).find((u) => u.email?.toLowerCase() === email);
  if (!user) {
    fail(`No hay ninguna cuenta con ${email}. Pídele que se registre primero en la tienda (Crear cuenta) y vuelve a intentarlo.`);
  }

  await setRoleFor(user.id, "admin");
  revalidatePath(PATH);
  redirect(`${PATH}?ok=dado`);
}
