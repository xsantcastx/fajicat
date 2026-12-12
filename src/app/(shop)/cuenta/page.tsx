import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { logout, updateProfile } from "@/app/auth/actions";
import { formatCOP } from "@/lib/format";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Reveal } from "@/components/motion";
import { Alert, ButtonLink, Card, EmptyState, Field, Input, StatusBadge } from "@/components/ui";
import { authMessage } from "@/app/auth/messages";

export const metadata = { title: "Mi cuenta | Fajicat", robots: { index: false, follow: false } };

const OK: Record<string, string> = {
  datos: "Tus datos se guardaron.",
  clave: "Tu contraseña se cambió.",
};

export default async function CuentaPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const error = authMessage(sp.error);
  if (!isSupabaseConfigured()) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-ink">Cuentas próximamente</h1>
        <p className="mt-2 text-ink/60">
          El acceso a cuentas estará disponible muy pronto. Por ahora puedes
          pedir por WhatsApp.
        </p>
        <ButtonLink href="/productos" size="lg" className="mt-6">
          Ver productos
        </ButtonLink>
      </section>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone, role")
    .eq("id", user.id)
    .maybeSingle();

  const { data: allOrders } = await supabase
    .from("orders")
    .select("id, created_at, status, total, channel")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // Hide abandoned checkouts: pending orders older than 24h.
  const cutoff = pendingCutoff();
  const orders = (allOrders ?? []).filter(
    (o) => o.status !== "pending" || new Date(o.created_at).getTime() >= cutoff,
  );

  return (
    <section className="mx-auto max-w-3xl px-5 py-8 sm:py-12">
      <div className="flex animate-fade-up flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">Mi cuenta</h1>
          {profile?.full_name && (
            <p className="mt-1 break-words text-ink/60">{profile.full_name}</p>
          )}
          <p className="mt-1 break-all text-sm text-ink/55">{user.email}</p>
        </div>
        <div className="flex flex-col gap-2 sm:items-end [&>form]:w-full sm:[&>form]:w-auto">
          {profile?.role === "admin" && (
            <ButtonLink href="/admin" variant="success" block>
              Panel admin
            </ButtonLink>
          )}
          <form action={logout}>
            <SubmitButton
              variant="secondary"
              size="md"
              pendingText="Cerrando…"
            >
              Cerrar sesión
            </SubmitButton>
          </form>
        </div>
      </div>

      {sp.ok && OK[sp.ok] && (
        <Alert tone="success" className="mt-6">
          {OK[sp.ok]}
        </Alert>
      )}
      {error && (
        <Alert tone="error" className="mt-6">
          {error}
        </Alert>
      )}

      <h2 className="mt-10 animate-fade-up text-xl font-bold text-ink [animation-delay:80ms]">Mis datos</h2>
      <Card className="mt-4 animate-fade-up [animation-delay:120ms]">
        <form action={updateProfile} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Nombre" htmlFor="full_name">
              <Input
                id="full_name"
                name="full_name"
                autoComplete="name"
                defaultValue={profile?.full_name ?? ""}
                maxLength={120}
              />
            </Field>
            <Field label="Celular / WhatsApp" htmlFor="phone">
              <Input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                defaultValue={profile?.phone ?? ""}
                maxLength={20}
              />
            </Field>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SubmitButton pendingText="Guardando…" block={false} className="w-full sm:w-auto">
              Guardar datos
            </SubmitButton>
            <ButtonLink href="/auth/nueva-clave" variant="secondary" className="w-full sm:w-auto">
              Cambiar contraseña
            </ButtonLink>
          </div>
        </form>
      </Card>

      <Reveal>
        <h2 className="mt-10 text-xl font-bold text-ink">Mis pedidos</h2>
      </Reveal>
      {orders.length === 0 ? (
        <Reveal className="mt-4">
          <EmptyState
            action={
              <ButtonLink href="/productos" block={false}>
                Ver productos
              </ButtonLink>
            }
          >
            Todavía no tienes pedidos. Cuando hagas uno, lo verás aquí.
          </EmptyState>
        </Reveal>
      ) : (
        <Reveal className="mt-4">
        <Card padded={false} className="overflow-hidden">
          <ul className="divide-y divide-ink/10">
            {orders.map((o) => (
              <li
                key={o.id}
                className="flex min-h-16 items-center justify-between gap-3 px-4 py-4 sm:px-5"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink">
                    Pedido #{o.id.slice(0, 8)}
                  </p>
                  <p className="text-sm text-ink/55">
                    {new Date(o.created_at).toLocaleDateString("es-CO", {
                      timeZone: "America/Bogota",
                    })}{" "}
                    ·{" "}
                    {o.channel === "whatsapp" ? "WhatsApp" : "En línea"}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <p className="font-semibold text-ink">
                    {formatCOP(Number(o.total))}
                  </p>
                  <StatusBadge status={o.status} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
        </Reveal>
      )}
    </section>
  );
}

// Server component, rendered per request: "now" is the request time.
function pendingCutoff() {
  return Date.now() - 24 * 60 * 60 * 1000;
}
