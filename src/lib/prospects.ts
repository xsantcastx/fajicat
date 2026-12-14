import type { Tone } from "@/components/ui";

/** Potential B2B clients contacted by WhatsApp (admin → Prospectos). */

export const PROSPECT_KINDS = ["clinica", "tienda", "peluqueria", "otro"] as const;
export type ProspectKind = (typeof PROSPECT_KINDS)[number];

export const KIND_LABEL: Record<ProspectKind, string> = {
  clinica: "Clínica veterinaria",
  tienda: "Tienda de mascotas",
  peluqueria: "Peluquería / guardería",
  otro: "Otro",
};

export const PROSPECT_STATUSES = [
  "pendiente",
  "enviado",
  "respondio",
  "interesado",
  "cliente",
  "no_interesado",
  "no_contactar",
] as const;
export type ProspectStatus = (typeof PROSPECT_STATUSES)[number];

export const STATUS_META: Record<ProspectStatus, { label: string; tone: Tone }> = {
  pendiente: { label: "Pendiente", tone: "warning" },
  enviado: { label: "Enviado", tone: "info" },
  respondio: { label: "Respondió", tone: "success" },
  interesado: { label: "Interesado", tone: "success" },
  cliente: { label: "Cliente", tone: "success" },
  no_interesado: { label: "No interesado", tone: "neutral" },
  no_contactar: { label: "No contactar", tone: "danger" },
};

/** Who is sending from their own WhatsApp. */
export const SENDERS = {
  mariana: {
    name: "Mariana",
    intro: "Soy Mariana, médica veterinaria y fundadora de Fajicat, en Medellín.",
  },
  alejandra: {
    name: "Alejandra",
    intro: "Soy Alejandra, socia fundadora de Fajicat, en Medellín.",
  },
} as const;
export type SenderKey = keyof typeof SENDERS;

export function isSender(value: string | undefined): value is SenderKey {
  return value !== undefined && Object.hasOwn(SENDERS, value);
}

/** List filters: each tab groups one or more statuses. */
export const PROSPECT_TABS = [
  { key: "pendientes", label: "Pendientes", statuses: ["pendiente"] },
  { key: "enviados", label: "Enviados", statuses: ["enviado"] },
  { key: "conversacion", label: "En conversación", statuses: ["respondio", "interesado"] },
  { key: "clientes", label: "Clientes", statuses: ["cliente"] },
  { key: "descartados", label: "Descartados", statuses: ["no_interesado", "no_contactar"] },
] as const satisfies readonly { key: string; label: string; statuses: readonly ProspectStatus[] }[];
export type ProspectTabKey = (typeof PROSPECT_TABS)[number]["key"];

export const PROSPECTS_PATH = "/admin/prospectos";

/** The list's own query string, so saving keeps the sender, tab and search. */
export function prospectsHref(view: { estado?: string; de?: string; q?: string }): string {
  const params = new URLSearchParams();
  const known = view.estado === "todos" || PROSPECT_TABS.some((t) => t.key === view.estado);
  if (view.estado && known && view.estado !== "pendientes") params.set("estado", view.estado);
  if (isSender(view.de) && view.de !== "mariana") params.set("de", view.de);
  const q = view.q?.trim().slice(0, 80);
  if (q) params.set("q", q);
  const query = params.toString();
  return query ? `${PROSPECTS_PATH}?${query}` : PROSPECTS_PATH;
}

/** What "Nuevo prospecto" hands back on failure, so the form is not wiped. */
export type ProspectFormState = {
  error: string | null;
  values: Partial<
    Record<"name" | "kind" | "city" | "whatsapp" | "source_url" | "personal_line" | "notes", string>
  >;
};

/** Soft daily cap, per phone: WhatsApp restricts numbers that message many strangers quickly. */
export const DAILY_LIMIT = 10;

export type Prospect = {
  id: string;
  name: string;
  kind: ProspectKind;
  city: string | null;
  whatsapp: string;
  source_url: string | null;
  personal_line: string | null;
  status: ProspectStatus;
  contacted_at: string | null;
  contacted_by: string | null;
  notes: string | null;
  created_at: string;
};

/** Statuses that still get a first-contact message. */
export function canMessage(status: ProspectStatus): boolean {
  return status === "pendiente";
}

/** "+57 300 123 4567" → "3001234567"; null when it isn't a Colombian mobile. */
export function normalizeMobile(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("57")) digits = digits.slice(2);
  return /^3\d{9}$/.test(digits) ? digits : null;
}

export function formatMobile(mobile: string): string {
  return mobile.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");
}

const PITCH: Record<ProspectKind, (name: string) => string> = {
  clinica: (name) =>
    "Hacemos fajas postquirúrgicas para gatos y perros: protegen la herida sin el estrés del cono. " +
    `¿Con quién puedo hablar en ${name} para enviarles los precios para clínicas? ` +
    "Hay descuento de bienvenida en el primer pedido. Pueden vernos en https://fajicat.com/veterinarias",
  tienda: (name) =>
    "Hacemos fajas postquirúrgicas para gatos y perros, lavables y en tallas XS a XL: " +
    "la alternativa al cono que piden los tutores después de una cirugía. " +
    `¿Con quién puedo hablar en ${name} para enviarles los precios por volumen? ` +
    "Hay descuento de bienvenida en el primer pedido. Pueden vernos en https://fajicat.com/productos",
  peluqueria: (name) => PITCH.tienda(name),
  otro: (name) =>
    "Hacemos fajas postquirúrgicas para gatos y perros: protegen la herida después de una esterilización " +
    `sin el estrés del cono. ¿Con quién puedo hablar en ${name} para enviarles los precios por volumen? ` +
    "Hay descuento de bienvenida en el primer pedido. Pueden vernos en https://fajicat.com/veterinarias",
};

/** First-contact message. Never quotes a price or the discount amount. */
export function prospectMessage(
  p: Pick<Prospect, "name" | "kind" | "personal_line">,
  sender: SenderKey,
): string {
  const fact = p.personal_line?.trim().replace(/[.\s]+$/, "");
  const personal = fact ? ` Vi en su página que ${fact}.` : "";
  return `Hola, ¿cómo están? ${SENDERS[sender].intro}${personal} ${PITCH[p.kind](p.name)}`;
}

/** Opens the chat with `text` already typed; the person still presses send. */
export function prospectWaLink(mobile: string, text: string): string {
  return `https://wa.me/57${mobile}?text=${encodeURIComponent(text)}`;
}

/** Start of today in Colombia (UTC-5, no daylight saving), in milliseconds. */
export function bogotaDayStart(now: Date = new Date()): number {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(now);
  return Date.parse(`${day}T00:00:00-05:00`);
}
