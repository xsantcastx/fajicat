"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { AuthFormState } from "./form-state";
import { AUTH_MESSAGES, type AuthMessageCode } from "./messages";

function authErrorCode(message: string): AuthMessageCode {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "credenciales";
  if (m.includes("email not confirmed")) return "confirmar";
  if (m.includes("already registered") || m.includes("already been registered")) return "existe";
  if (m.includes("password") && (m.includes("at least") || m.includes("weak") || m.includes("short")))
    return "clave-debil";
  if (m.includes("rate limit") || m.includes("too many") || m.includes("security purposes"))
    return "intentos";
  if (m.includes("invalid") && m.includes("email")) return "correo";
  if (m.includes("fetch") || m.includes("network")) return "red";
  return "general";
}

const authError = (message: string) => AUTH_MESSAGES[authErrorCode(message)];

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * Login and sign-up return their error (used with `useActionState`) instead of
 * redirecting, so the form keeps what the person typed.
 */
export async function login(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const values = { email };
  if (!isSupabaseConfigured()) {
    return { error: "La autenticación aún no está disponible.", values };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: authError(error.message), values };
  redirect("/cuenta");
}

export async function signup(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const full_name = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const values = { email, full_name, phone };
  if (!isSupabaseConfigured()) {
    return { error: "El registro aún no está disponible.", values };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name, phone },
      emailRedirectTo: `${SITE_URL}/auth/callback`,
    },
  });
  if (error) return { error: authError(error.message), values };
  redirect("/auth/login?registered=1");
}

/** Sends the reset link. Always reports success so nobody can probe which emails exist. */
export async function requestPasswordReset(formData: FormData) {
  if (!isSupabaseConfigured()) {
    redirect("/auth/recuperar?error=sin-servicio");
  }
  const email = String(formData.get("email") ?? "").trim();
  if (!email) redirect("/auth/recuperar?error=falta-correo");

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${SITE_URL}/auth/callback?next=/auth/nueva-clave`,
  });
  // Only surface rate limits; "user not found" must look like success.
  if (error && /rate limit|too many|security purposes/i.test(error.message)) {
    redirect(`/auth/recuperar?error=${authErrorCode(error.message)}`);
  }
  redirect("/auth/recuperar?sent=1");
}

/** Sets a new password for the signed-in user (after the email link, or from Mi cuenta). */
export async function updatePassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 6) {
    redirect("/auth/nueva-clave?error=clave-corta");
  }
  if (password !== confirm) {
    redirect("/auth/nueva-clave?error=clave-distinta");
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/auth/recuperar?error=enlace");
  }
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    const code: AuthMessageCode = /different from the old|same password/i.test(error.message)
      ? "clave-igual"
      : authErrorCode(error.message);
    redirect(`/auth/nueva-clave?error=${code}`);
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
    redirect("/cuenta?error=datos");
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
