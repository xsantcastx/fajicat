import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { logout } from "@/app/auth/actions";
import { formatCOP } from "@/lib/format";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ButtonLink, Card, EmptyState, StatusBadge } from "@/components/ui";

export default async function CuentaPage() {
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">Mi cuenta</h1>
          <p className="mt-1 break-words text-ink/60">
            {profile?.full_name || user.email}
          </p>
          <p className="break-all text-sm text-ink/55">{user.email}</p>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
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

      <h2 className="mt-10 text-xl font-bold text-ink">Mis pedidos</h2>
      {orders.length === 0 ? (
        <div className="mt-4">
          <EmptyState>Todavía no tienes pedidos.</EmptyState>
        </div>
      ) : (
        <Card padded={false} className="mt-4 overflow-hidden">
          <ul className="divide-y divide-ink/10">
            {orders.map((o) => (
              <li
                key={o.id}
                className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink">
                    Pedido #{o.id.slice(0, 8)}
                  </p>
                  <p className="text-sm text-ink/55">
                    {new Date(o.created_at).toLocaleDateString("es-CO")} ·{" "}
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
      )}
    </section>
  );
}

// Server component, rendered per request: "now" is the request time.
function pendingCutoff() {
  return Date.now() - 24 * 60 * 60 * 1000;
}
