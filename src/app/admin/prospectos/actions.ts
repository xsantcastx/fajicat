"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  PROSPECTS_PATH,
  PROSPECT_KINDS,
  PROSPECT_STATUSES,
  SENDERS,
  isSender,
  normalizeMobile,
  prospectsHref,
  type ProspectFormState,
  type ProspectKind,
  type ProspectStatus,
} from "@/lib/prospects";

const UNIQUE_VIOLATION = "23505";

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

/** The list view the form was sent from; rebuilt from known keys only. */
function listHref(formData: FormData): string {
  return prospectsHref({
    estado: String(formData.get("estado") ?? ""),
    de: String(formData.get("de") ?? ""),
    q: String(formData.get("q") ?? ""),
  });
}

/** The page shows a fixed message per code, never text taken from the URL. */
function fail(formData: FormData): never {
  const path = listHref(formData);
  redirect(`${path}${path.includes("?") ? "&" : "?"}error=fallo`);
}

function done(formData: FormData) {
  revalidatePath(PROSPECTS_PATH);
  // Only leave the page when an old notice is showing: staying put keeps the
  // scroll position.
  if (formData.get("con_aviso")) redirect(listHref(formData));
}

function text(formData: FormData, key: string, max: number): string | null {
  const value = String(formData.get(key) ?? "").trim().slice(0, max);
  return value || null;
}

const FORM_ERRORS = {
  nombre: "El nombre es obligatorio.",
  numero: "Escribe un celular colombiano de 10 dígitos que empiece por 3.",
  tipo: "Elige el tipo de negocio.",
  enlace: "El enlace debe empezar por http:// o https://.",
  duplicado: "Ya hay un prospecto con ese número de WhatsApp.",
  fallo: "No se pudo guardar. Intenta de nuevo.",
} as const;

export async function createProspectAction(
  _prev: ProspectFormState,
  formData: FormData,
): Promise<ProspectFormState> {
  const supabase = await requireAdmin();
  const raw = (key: string) => String(formData.get(key) ?? "");
  const back = (code: keyof typeof FORM_ERRORS): ProspectFormState => ({
    error: FORM_ERRORS[code],
    values: {
      name: raw("name"),
      kind: raw("kind"),
      city: raw("city"),
      whatsapp: raw("whatsapp"),
      source_url: raw("source_url"),
      personal_line: raw("personal_line"),
      notes: raw("notes"),
    },
  });

  const name = text(formData, "name", 120);
  if (!name) return back("nombre");
  const whatsapp = normalizeMobile(raw("whatsapp"));
  if (!whatsapp) return back("numero");
  const kind = raw("kind") as ProspectKind;
  if (!PROSPECT_KINDS.includes(kind)) return back("tipo");
  const sourceUrl = text(formData, "source_url", 300);
  if (sourceUrl && !/^https?:\/\//i.test(sourceUrl)) return back("enlace");

  // Same number already saved (also covers a double submit).
  const { data: existing } = await supabase
    .from("prospects")
    .select("id")
    .eq("whatsapp", whatsapp)
    .limit(1);
  if (existing && existing.length > 0) return back("duplicado");

  const { error } = await supabase.from("prospects").insert({
    name,
    kind,
    whatsapp,
    city: text(formData, "city", 80),
    source_url: sourceUrl,
    personal_line: text(formData, "personal_line", 200),
    notes: text(formData, "notes", 1000),
  });
  if (error) return back(error.code === UNIQUE_VIOLATION ? "duplicado" : "fallo");

  revalidatePath(PROSPECTS_PATH);
  redirect(`${PROSPECTS_PATH}?aviso=creado`);
}

/** "Ya lo envié". Only a pending row changes, so a double tap is harmless. */
export async function markProspectSentAction(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const sender = String(formData.get("de") ?? "");
  if (!id || !isSender(sender)) fail(formData);

  const { error } = await supabase
    .from("prospects")
    .update({
      status: "enviado",
      contacted_at: new Date().toISOString(),
      contacted_by: SENDERS[sender].name,
    })
    .eq("id", id)
    .eq("status", "pendiente");
  if (error) fail(formData);

  done(formData);
}

/** Status and notes from the "Estado y notas" form on each card. */
export async function updateProspectAction(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as ProspectStatus;
  if (!id || !PROSPECT_STATUSES.includes(status)) fail(formData);

  const { error } = await supabase
    .from("prospects")
    .update({
      status,
      notes: text(formData, "notes", 1000),
      // Back to pending means it was not sent after all.
      ...(status === "pendiente" ? { contacted_at: null, contacted_by: null } : null),
    })
    .eq("id", id);
  if (error) fail(formData);

  // Marked as sent from this form instead of with "Ya lo envié": record it too.
  const sender = String(formData.get("de") ?? "");
  if (status === "enviado" && isSender(sender)) {
    const { error: stampError } = await supabase
      .from("prospects")
      .update({ contacted_at: new Date().toISOString(), contacted_by: SENDERS[sender].name })
      .eq("id", id)
      .is("contacted_at", null);
    if (stampError) fail(formData);
  }

  done(formData);
}
