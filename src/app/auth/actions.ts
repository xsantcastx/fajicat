"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function authError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Correo o contraseña incorrectos.";
  if (m.includes("email not confirmed")) return "Confirma tu correo antes de iniciar sesión.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Ya existe una cuenta con ese correo.";
  if (m.includes("password") && (m.includes("at least") || m.includes("weak") || m.includes("short")))
    return "La contraseña es muy débil o muy corta (mínimo 6 caracteres).";
  if (m.includes("rate limit") || m.includes("too many") || m.includes("security purposes"))
    return "Demasiados intentos. Espera un momento e inténtalo de nuevo.";
  if (m.includes("invalid") && m.includes("email")) return "El correo no es válido.";
  if (m.includes("fetch") || m.includes("network")) return "No se pudo conectar. Inténtalo de nuevo.";
  return "No se pudo completar la solicitud. Inténtalo de nuevo.";
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function login(formData: FormData) {
  if (!isSupabaseConfigured()) {
    redirect(
      `/auth/login?error=${encodeURIComponent("La autenticación aún no está disponible.")}`,
    );
  }
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    redirect(`/auth/login?error=${encodeURIComponent(authError(error.message))}`);
  }
  redirect("/cuenta");
}

export async function signup(formData: FormData) {
  if (!isSupabaseConfigured()) {
    redirect(
      `/auth/registro?error=${encodeURIComponent("El registro aún no está disponible.")}`,
    );
  }
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const full_name = String(formData.get("full_name") ?? "");
  const phone = String(formData.get("phone") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name, phone },
      emailRedirectTo: `${SITE_URL}/auth/callback`,
    },
  });
  if (error) {
    redirect(`/auth/registro?error=${encodeURIComponent(authError(error.message))}`);
  }
  redirect("/auth/login?registered=1");
}

export async function logout() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
