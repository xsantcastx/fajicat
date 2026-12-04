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

/** Sends the reset link. Always reports success so nobody can probe which emails exist. */
export async function requestPasswordReset(formData: FormData) {
  if (!isSupabaseConfigured()) {
    redirect(`/auth/recuperar?error=${encodeURIComponent("La recuperación aún no está disponible.")}`);
  }
  const email = String(formData.get("email") ?? "").trim();
  if (!email) redirect(`/auth/recuperar?error=${encodeURIComponent("Escribe tu correo.")}`);

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${SITE_URL}/auth/callback?next=/auth/nueva-clave`,
  });
  // Only surface rate limits; "user not found" must look like success.
  if (error && /rate limit|too many|security purposes/i.test(error.message)) {
    redirect(`/auth/recuperar?error=${encodeURIComponent(authError(error.message))}`);
  }
  redirect("/auth/recuperar?sent=1");
}

/** Sets a new password for the signed-in user (after the email link, or from Mi cuenta). */
export async function updatePassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 6) {
    redirect(`/auth/nueva-clave?error=${encodeURIComponent("La contraseña debe tener mínimo 6 caracteres.")}`);
  }
  if (password !== confirm) {
    redirect(`/auth/nueva-clave?error=${encodeURIComponent("Las contraseñas no coinciden.")}`);
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect(`/auth/recuperar?error=${encodeURIComponent("El enlace venció. Pide uno nuevo.")}`);
  }
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    const msg = /different from the old|same password/i.test(error.message)
      ? "La nueva contraseña debe ser distinta a la anterior."
      : authError(error.message);
    redirect(`/auth/nueva-clave?error=${encodeURIComponent(msg)}`);
  }
  redirect("/cuenta?ok=clave");
}

/** Customer edits their own name/phone (the DB only lets them touch these two columns). */
export async function updateProfile(formData: FormData) {
  const full_name = String(formData.get("full_name") ?? "").trim().slice(0, 120);
  const phone = String(formData.get("phone") ?? "").replace(/[^\d+ ]/g, "").trim().slice(0, 20);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: full_name || null, phone: phone || null })
    .eq("id", user.id);
  if (error) {
    redirect(`/cuenta?error=${encodeURIComponent("No se pudieron guardar tus datos. Inténtalo de nuevo.")}`);
  }
  redirect("/cuenta?ok=datos");
}

export async function logout() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
