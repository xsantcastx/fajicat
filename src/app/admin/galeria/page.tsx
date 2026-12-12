import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { blobConfigured, instagramConfigured, systemTokenMode } from "@/lib/instagram";
import { Alert, Badge, EmptyState, PageHeader, buttonClasses, cn } from "@/components/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { InstagramIcon, PlayIcon } from "@/components/brand/icons";
import {
  approveAllAction,
  disconnectAction,
  setMediaStatusAction,
  syncNowAction,
} from "./actions";

export const metadata = { title: "Galería" };

export const dynamic = "force-dynamic";

const TABS = [
  { key: "pending", label: "Por revisar" },
  { key: "approved", label: "Publicadas" },
  { key: "hidden", label: "Ocultas" },
] as const;
type Tab = (typeof TABS)[number]["key"];

type Media = {
  id: string;
  source: string;
  media_type: string;
  url: string;
  poster_url: string | null;
  width: number;
  height: number;
  caption: string | null;
  permalink: string | null;
  taken_at: string | null;
  status: Tab;
};

const dateFmt = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const dateTimeFmt = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

/** True when the token expires within a week (module-level: keeps render pure). */
function expiresSoon(iso: string | null) {
  return iso ? Date.parse(iso) - Date.now() < 7 * 864e5 : false;
}

export default async function AdminGaleriaPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; saved?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const tab: Tab = TABS.some((t) => t.key === sp.tab) ? (sp.tab as Tab) : "pending";

  const supabase = await createClient();
  const [{ data: items }, counts, { data: account }] = await Promise.all([
    supabase
      .from("instagram_media")
      .select("id, source, media_type, url, poster_url, width, height, caption, permalink, taken_at, status")
      .eq("status", tab)
      .order("taken_at", { ascending: false, nullsFirst: false })
      .limit(120),
    Promise.all(
      TABS.map(async (t) => {
        const { count } = await supabase
          .from("instagram_media")
          .select("id", { count: "exact", head: true })
          .eq("status", t.key);
        return [t.key, count ?? 0] as const;
      }),
    ).then(Object.fromEntries) as Promise<Record<Tab, number>>,
    // Token row is service-role only; read just the display fields.
    createAdminClient()
      .from("instagram_account")
      .select("username, token_expires_at, last_sync_at, last_sync_error")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  const media = (items ?? []) as Media[];
  const ready = instagramConfigured() && blobConfigured();
  // System-token mode is "connected" from the env alone (row appears on first sync).
  const system = systemTokenMode();
  const connected = Boolean(account) || system;

  return (
    <div>
      <PageHeader
        title="Galería"
        description="Fotos y videos de @faji_cat. Nada aparece en la web hasta que lo publiques."
        actions={
          <Link href="/galeria" target="_blank" className={buttonClasses({ variant: "secondary", block: true })}>
            Ver galería pública
          </Link>
        }
      />

      {sp.saved && <Alert tone="success" className="mb-4">{sp.saved}</Alert>}
      {sp.error && <Alert tone="error" className="mb-4">{sp.error}</Alert>}

      {/* Connection */}
      <section className="mb-6 rounded-2xl border border-ink/10 bg-white p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-orange/12 text-brand-orange-dark">
            <InstagramIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1 text-sm">
            {!ready ? (
              <>
                <p className="font-semibold text-ink">Falta configurar la conexión</p>
                <p className="mt-1 text-ink/60">
                  {instagramConfigured() ? "" : "Agrega INSTAGRAM_ACCESS_TOKEN e INSTAGRAM_USER_ID en Vercel. "}
                  {blobConfigured() ? "" : "Conecta un almacenamiento Vercel Blob al proyecto. "}
                  Los pasos están en docs/INSTAGRAM.md.
                </p>
              </>
            ) : connected ? (
              <>
                <p className="font-semibold text-ink">
                  Conectado{account?.username ? ` como @${account.username}` : ""}
                </p>
                <p className="mt-1 text-ink/60">
                  {account?.last_sync_at
                    ? `Última sincronización: ${dateTimeFmt.format(new Date(account.last_sync_at))}.`
                    : "Aún no se ha sincronizado."}{" "}
                  Se sincroniza sola cada 4 horas.
                </p>
                {account?.last_sync_error && (
                  <p className="mt-1 text-red-700">Último error: {account.last_sync_error}</p>
                )}
                {!system && account && expiresSoon(account.token_expires_at) && (
                    <p className="mt-1 text-amber-800">
                      El permiso de Instagram vence pronto. Vuelve a conectar.
                    </p>
                  )}
              </>
            ) : (
              <>
                <p className="font-semibold text-ink">Instagram no está conectado</p>
                <p className="mt-1 text-ink/60">
                  Inicia sesión con la cuenta @faji_cat una sola vez.
                </p>
              </>
            )}
          </div>
        </div>

        {ready && (
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            {connected ? (
              <>
                <form action={syncNowAction} className="sm:w-auto">
                  <SubmitButton pendingText="Sincronizando…" size="md" className="sm:w-auto">
                    Sincronizar ahora
                  </SubmitButton>
                </form>
                {!system && (<>
                <a href="/api/instagram/connect" className={buttonClasses({ variant: "secondary", size: "md", block: true, className: "sm:w-auto" })}>
                  Volver a conectar
                </a>
                <form action={disconnectAction} className="sm:ml-auto">
                  <SubmitButton variant="ghost" size="md" pendingText="Desconectando…" className="sm:w-auto">
                    Desconectar
                  </SubmitButton>
                </form>
                </>)}
              </>
            ) : (
              <a href="/api/instagram/connect" className={buttonClasses({ size: "md", block: true, className: "sm:w-auto" })}>
                <InstagramIcon className="h-5 w-5" />
                Conectar Instagram
              </a>
            )}
          </div>
        )}
      </section>

      {/* Tabs */}
      <nav className="flex gap-1 overflow-x-auto rounded-full border border-ink/10 bg-white p-1" aria-label="Estado">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/galeria?tab=${t.key}`}
            aria-current={tab === t.key ? "page" : undefined}
            className={cn(
              "flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition",
              tab === t.key ? "bg-brand-orange text-white" : "text-ink/65 hover:text-ink active:bg-ink/5",
            )}
          >
            {t.label}
            <span className={cn("text-xs", tab === t.key ? "text-white/80" : "text-ink/40")}>
              {counts[t.key]}
            </span>
          </Link>
        ))}
      </nav>

      {tab === "pending" && media.length > 1 && (
        <form action={approveAllAction} className="mt-4">
          <SubmitButton variant="success" size="md" pendingText="Publicando…" className="sm:w-auto">
            Publicar todas ({counts.pending})
          </SubmitButton>
        </form>
      )}

      {media.length === 0 ? (
        <div className="mt-6">
          <EmptyState>
            {tab === "pending"
              ? "No hay nada por revisar. Lo nuevo de Instagram aparecerá aquí."
              : tab === "approved"
                ? "Aún no has publicado nada de Instagram."
                : "No hay elementos ocultos."}
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-5 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {media.map((m) => (
            <li
              key={m.id}
              className="flex animate-fade-up flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white"
            >
              <div className="relative aspect-[4/5] bg-ink/5">
                {m.media_type === "video" ? (
                  <video
                    src={m.url}
                    poster={m.poster_url ?? undefined}
                    controls
                    playsInline
                    muted
                    preload="none"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={m.url}
                    alt={m.caption?.slice(0, 120) || "Foto de Instagram"}
                    fill
                    sizes="(max-width: 420px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                )}
                <div className="pointer-events-none absolute left-2 top-2 flex gap-1.5">
                  <Badge tone={m.source === "story" ? "warning" : "info"}>
                    {m.source === "story" ? "Historia" : "Publicación"}
                  </Badge>
                  {m.media_type === "video" && (
                    <Badge tone="neutral">
                      <PlayIcon className="h-3 w-3" /> Video
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-3">
                <div className="text-xs text-ink/55">
                  {m.taken_at ? dateFmt.format(new Date(m.taken_at)) : "Sin fecha"}
                  {m.permalink && (
                    <>
                      {" · "}
                      <a href={m.permalink} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-orange-dark underline-offset-2 hover:underline">
                        Ver en Instagram
                      </a>
                    </>
                  )}
                  {m.caption && <p className="mt-1 line-clamp-2 text-ink/70">{m.caption}</p>}
                </div>

                <form action={setMediaStatusAction} className="mt-auto flex gap-2">
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="tab" value={tab} />
                  {m.status !== "approved" && (
                    <SubmitButton name="status" value="approved" variant="success" size="sm" pendingText="…">
                      Publicar
                    </SubmitButton>
                  )}
                  {m.status !== "hidden" && (
                    <SubmitButton name="status" value="hidden" variant="secondary" size="sm" pendingText="…">
                      {m.status === "approved" ? "Quitar" : "Ocultar"}
                    </SubmitButton>
                  )}
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
