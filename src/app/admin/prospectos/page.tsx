import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SubmitButton } from "@/components/admin/SubmitButton";
import {
  Alert,
  Badge,
  Button,
  ButtonAnchor,
  ButtonLink,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Select,
  StatTile,
  Textarea,
  cn,
} from "@/components/ui";
import {
  DAILY_LIMIT,
  KIND_LABEL,
  PROSPECT_STATUSES,
  PROSPECT_TABS,
  SENDERS,
  STATUS_META,
  bogotaDayStart,
  canMessage,
  formatMobile,
  isSender,
  prospectMessage,
  prospectsHref,
  prospectWaLink,
  type Prospect,
  type ProspectStatus,
  type ProspectTabKey,
  type SenderKey,
} from "@/lib/prospects";
import { markProspectSentAction, updateProspectAction } from "./actions";

export const metadata = { title: "Prospectos" };

export const dynamic = "force-dynamic";

const NOTICES: Record<string, string> = {
  creado: "Prospecto guardado.",
};
const ERRORS: Record<string, string> = {
  fallo: "No se pudo guardar. Intenta de nuevo.",
};

const DAY = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  day: "numeric",
  month: "long",
});

type Params = { estado?: string; de?: string; q?: string; aviso?: string; error?: string };

export default async function ProspectosPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const sp = await searchParams;
  const sender: SenderKey = isSender(sp.de) ? sp.de : "mariana";
  const tabKey: ProspectTabKey | "todos" =
    sp.estado === "todos"
      ? "todos"
      : (PROSPECT_TABS.find((t) => t.key === sp.estado)?.key ?? "pendientes");
  const q = (sp.q ?? "").trim().slice(0, 80);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("prospects")
    .select(
      "id, name, kind, city, whatsapp, source_url, personal_line, status, contacted_at, contacted_by, notes, created_at",
    )
    .order("created_at", { ascending: false })
    .order("name");
  const all = (data ?? []) as Prospect[];

  const inTab = (p: Prospect, key: ProspectTabKey | "todos") =>
    key === "todos" ||
    (PROSPECT_TABS.find((t) => t.key === key)!.statuses as readonly ProspectStatus[]).includes(
      p.status,
    );
  const count = (key: ProspectTabKey) => all.filter((p) => inTab(p, key)).length;

  const needle = q.toLowerCase();
  const digits = q.replace(/\D/g, "");
  const shown = all.filter(
    (p) =>
      inTab(p, tabKey) &&
      (!needle ||
        p.name.toLowerCase().includes(needle) ||
        (p.city ?? "").toLowerCase().includes(needle) ||
        (digits.length >= 3 && p.whatsapp.includes(digits))),
  );

  const dayStart = bogotaDayStart();
  const isToday = (iso: string | null) => iso !== null && Date.parse(iso) >= dayStart;
  // WhatsApp restricts each phone number, so the limit counts per sender.
  const sentToday = all.filter(
    (p) => p.contacted_by === SENDERS[sender].name && isToday(p.contacted_at),
  ).length;

  /** Link to this page keeping the current sender, tab and search. */
  const href = (next: { estado?: string; de?: string; q?: string }) =>
    prospectsHref({ estado: tabKey, de: sender, q, ...next });

  /** Sent with every card form so saving comes back to this same view. */
  const viewFields = (
    <>
      <input type="hidden" name="estado" value={tabKey} />
      <input type="hidden" name="de" value={sender} />
      <input type="hidden" name="q" value={q} />
      {(sp.aviso || sp.error) && <input type="hidden" name="con_aviso" value="1" />}
    </>
  );

  const tabs: { key: ProspectTabKey | "todos"; label: string; n: number }[] = [
    ...PROSPECT_TABS.map((t) => ({ key: t.key, label: t.label, n: count(t.key) })),
    { key: "todos", label: "Todos", n: all.length },
  ];

  return (
    <div>
      <PageHeader
        title="Prospectos"
        description="Negocios a los que escribir por WhatsApp. Cada mensaje lo envías tú desde tu WhatsApp."
        actions={
          <ButtonLink href="/admin/prospectos/nuevo" block>
            + Nuevo prospecto
          </ButtonLink>
        }
      />

      {error && (
        <Alert tone="error" className="mb-4">
          No se pudo cargar la lista de prospectos. Si es la primera vez, falta aplicar la
          migración de la base de datos.
        </Alert>
      )}
      {sp.aviso && NOTICES[sp.aviso] && (
        <Alert tone="success" className="mb-4">
          {NOTICES[sp.aviso]}
        </Alert>
      )}
      {sp.error && (
        <Alert tone="error" className="mb-4">
          {ERRORS[sp.error] ?? ERRORS.fallo}
        </Alert>
      )}

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Pendientes" value={count("pendientes")} accent />
        <StatTile label={`Enviados hoy (${SENDERS[sender].name})`} value={`${sentToday} de ${DAILY_LIMIT}`} />
        <StatTile label="En conversación" value={count("conversacion")} />
        <StatTile label="Clientes" value={count("clientes")} />
      </section>

      {sentToday >= DAILY_LIMIT && (
        <Alert tone="warning" className="mt-4">
          {SENDERS[sender].name} ya lleva {sentToday} mensajes hoy. Es mejor seguir mañana: WhatsApp puede restringir un
          número que escribe a muchos desconocidos el mismo día.
        </Alert>
      )}

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p id="sender-label" className="text-sm font-medium text-ink/70">
            Quién envía
          </p>
          <div
            role="group"
            aria-labelledby="sender-label"
            className="grid grid-cols-2 gap-1 rounded-full border border-ink/15 bg-cream p-1 sm:inline-grid"
          >
            {(Object.keys(SENDERS) as SenderKey[]).map((key) => (
              <Link
                key={key}
                href={href({ de: key })}
                aria-current={key === sender ? "true" : undefined}
                className={cn(
                  "flex min-h-10 items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors",
                  key === sender
                    ? "bg-white text-ink shadow-sm"
                    : "text-ink/60 hover:text-ink active:bg-ink/5",
                )}
              >
                {SENDERS[key].name}
              </Link>
            ))}
          </div>
        </div>

        <form
          action="/admin/prospectos"
          className="flex flex-col gap-3 border-t border-ink/10 pt-3 sm:flex-row sm:items-end"
        >
          {tabKey !== "pendientes" && <input type="hidden" name="estado" value={tabKey} />}
          {sender !== "mariana" && <input type="hidden" name="de" value={sender} />}
          <Field label="Buscar" htmlFor="prospect-search" className="sm:w-72">
            <Input
              id="prospect-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Nombre, municipio o número…"
            />
          </Field>
          <Button type="submit" variant="secondary" size="md" block>
            Buscar
          </Button>
          {q && (
            <Link
              href={href({ q: "" })}
              className="flex min-h-10 items-center justify-center rounded-full px-3 text-sm font-medium text-ink/60 hover:text-brand-orange-dark"
            >
              Quitar búsqueda
            </Link>
          )}
        </form>
      </div>

      <nav aria-label="Filtrar por estado" className="-mx-4 mt-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-1">
          {tabs.map((t) => {
            const active = t.key === tabKey;
            return (
              <li key={t.key}>
                <Link
                  href={href({ estado: t.key })}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors",
                    active
                      ? "bg-brand-orange/10 text-brand-orange-dark"
                      : "text-ink/70 hover:bg-white hover:text-ink active:bg-ink/5",
                  )}
                >
                  {t.label}
                  <span className="text-xs font-medium text-ink/55">{t.n}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {shown.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            action={
              all.length === 0 ? (
                <ButtonLink href="/admin/prospectos/nuevo">+ Nuevo prospecto</ButtonLink>
              ) : undefined
            }
          >
            {all.length === 0
              ? "Aún no hay prospectos. Agrega el primero."
              : q
                ? "Sin resultados para esa búsqueda."
                : "No hay prospectos en este estado."}
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
          {shown.map((p) => {
            const meta = STATUS_META[p.status];
            const message = prospectMessage(p, sender);
            return (
              <li key={p.id}>
                <Card className="flex h-full flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="min-w-0 break-words text-base font-semibold text-ink">
                      {p.name}
                    </h2>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                      {canMessage(p.status) && isToday(p.created_at) && (
                        <Badge tone="info">Nuevo hoy</Badge>
                      )}
                    </div>
                  </div>
                  <p className="-mt-2 text-sm text-ink/60">
                    {[KIND_LABEL[p.kind], p.city, formatMobile(p.whatsapp)]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>

                  {canMessage(p.status) ? (
                    <>
                      <p className="whitespace-pre-wrap break-words rounded-xl bg-cream p-3 text-sm leading-relaxed text-ink/80">
                        {message}
                      </p>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <ButtonAnchor
                          href={prospectWaLink(p.whatsapp, message)}
                          target="_blank"
                          rel="noopener noreferrer"
                          size="md"
                          block
                        >
                          Abrir en WhatsApp
                        </ButtonAnchor>
                        <form action={markProspectSentAction}>
                          <input type="hidden" name="id" value={p.id} />
                          {viewFields}
                          <SubmitButton variant="secondary" size="md">
                            Ya lo envié
                          </SubmitButton>
                        </form>
                      </div>
                    </>
                  ) : (
                    p.contacted_at && (
                      <p className="text-sm text-ink/70">
                        Enviado el {DAY.format(new Date(p.contacted_at))}
                        {p.contacted_by ? ` por ${p.contacted_by}` : ""}.
                      </p>
                    )
                  )}

                  {p.notes && (
                    <p className="whitespace-pre-wrap break-words text-sm text-ink/70">{p.notes}</p>
                  )}

                  <div className="mt-auto flex flex-col gap-1">
                    {p.source_url && /^https?:\/\//i.test(p.source_url) && (
                      <a
                        href={p.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-10 items-center text-sm font-medium text-brand-orange-dark underline-offset-2 hover:underline"
                      >
                        Ver su página
                      </a>
                    )}
                    <details className="group border-t border-ink/10">
                      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-ink/70 [&::-webkit-details-marker]:hidden">
                        Estado y notas
                        <span
                          aria-hidden="true"
                          className="text-ink/55 transition-transform motion-safe:duration-200 group-open:rotate-180"
                        >
                          ▾
                        </span>
                      </summary>
                      <form action={updateProspectAction} className="space-y-3 pb-1 pt-2">
                        <input type="hidden" name="id" value={p.id} />
                        {viewFields}
                        <Field label="Estado" htmlFor={`status-${p.id}`}>
                          {/* key: an uncontrolled select ignores a later defaultValue,
                              so after "Ya lo envié" it would still say Pendiente. */}
                          <Select
                            key={p.status}
                            id={`status-${p.id}`}
                            name="status"
                            defaultValue={p.status}
                          >
                            {PROSPECT_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {STATUS_META[s].label}
                              </option>
                            ))}
                          </Select>
                        </Field>
                        <Field label="Notas" htmlFor={`notes-${p.id}`}>
                          <Textarea
                            id={`notes-${p.id}`}
                            name="notes"
                            rows={2}
                            maxLength={1000}
                            defaultValue={p.notes ?? ""}
                            placeholder="Qué respondieron, con quién hablar…"
                          />
                        </Field>
                        <SubmitButton variant="secondary" size="md">
                          Guardar
                        </SubmitButton>
                      </form>
                    </details>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
