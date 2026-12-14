import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { markClientInvoicesPaidAction, updateClientAction } from "@/app/admin/actions";
import { INVOICE_ISSUER, loadInvoicePrices } from "@/lib/invoice";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { DeleteClientButton } from "@/components/admin/DeleteClientButton";
import { formatCOP } from "@/lib/format";
import {
  Alert,
  ButtonAnchor,
  ButtonLink,
  Card,
  CardHeader,
  Field,
  Input,
  ListRow,
  PageHeader,
  StatusBadge,
  Textarea,
} from "@/components/ui";

export const metadata = { title: "Cliente" };

export const dynamic = "force-dynamic";

type Client = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  prices: Record<string, number> | null;
};

const SIZES = ["XS", "S", "M", "L", "XL"] as const;
const WHATSAPP_RE = /\D/g;

export default async function ClientePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string; paid?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("clients")
    .select("id, name, phone, email, address, notes, prices")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const client = data as Client;

  const [{ data: invData, count: invoiceCount }, { data: allData }, catalog] = await Promise.all([
    supabase
      .from("orders")
      .select("id, created_at, total, status", { count: "exact" })
      .eq("client_id", id)
      .order("created_at", { ascending: false })
      .limit(20),
    // Every invoice (just status + total) for the account statement
    supabase.from("orders").select("total, status").eq("client_id", id),
    loadInvoicePrices(supabase),
  ]);
  const all = (allData ?? []) as { total: number | string; status: string }[];
  const sum = (f: (s: string) => boolean) =>
    all.filter((o) => f(o.status)).reduce((t, o) => t + Number(o.total), 0);
  const owed = sum((s) => s === "pending");
  const pendingCount = all.filter((o) => o.status === "pending").length;
  const paidTotal = sum((s) => s === "paid" || s === "shipped" || s === "delivered");
  const phone = (client.phone ?? "").replace(WHATSAPP_RE, "");
  const waPhone = phone.length === 10 ? `57${phone}` : phone;
  const reminder = `Hola ${client.name}, te comparto tu estado de cuenta con Fajicat: ${pendingCount} factura${pendingCount === 1 ? "" : "s"} pendiente${pendingCount === 1 ? "" : "s"} por ${formatCOP(owed)}. Puedes pagar a ${INVOICE_ISSUER.bank.replace("Banco: ", "")}, ${INVOICE_ISSUER.account}. ¡Gracias!`;
  const invoices = (invData ?? []) as {
    id: string;
    created_at: string;
    total: number | string;
    status: string;
  }[];

  return (
    <div className="max-w-xl">
      <PageHeader
        back={{ href: "/admin/clientes", label: "Clientes" }}
        title={client.name}
        description={`${invoiceCount ?? 0} ${
          invoiceCount === 1 ? "factura asociada" : "facturas asociadas"
        }`}
        actions={
          <ButtonLink href={`/admin/facturas/nueva?client=${client.id}`} block>
            + Nueva factura para este cliente
          </ButtonLink>
        }
      />

      {sp.saved && (
        <Alert tone="success" className="mb-4">
          Cambios guardados.
        </Alert>
      )}
      {sp.paid && (
        <Alert tone="success" className="mb-4">
          Facturas pendientes marcadas como pagadas.
        </Alert>
      )}
      {sp.error && (
        <Alert tone="error" className="mb-4">
          {sp.error}
        </Alert>
      )}

      <Card className="mb-6">
        <CardHeader title="Estado de cuenta" />
        <div className="grid grid-cols-2 gap-3">
          <div className={`rounded-xl p-3 ${owed > 0 ? "bg-amber-50" : "bg-cream"}`}>
            <p className="text-sm text-ink/60">Por cobrar</p>
            <p className={`text-xl font-bold tabular-nums ${owed > 0 ? "text-amber-700" : "text-ink"}`}>
              {formatCOP(owed)}
            </p>
            <p className="text-sm text-ink/55">
              {pendingCount} pendiente{pendingCount === 1 ? "" : "s"}
            </p>
          </div>
          <div className="rounded-xl bg-cream p-3">
            <p className="text-sm text-ink/60">Pagado</p>
            <p className="text-xl font-bold tabular-nums text-ink">{formatCOP(paidTotal)}</p>
            <p className="text-sm text-ink/55">histórico</p>
          </div>
        </div>
        {pendingCount > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {waPhone && (
              <ButtonAnchor
                href={`https://wa.me/${waPhone}?text=${encodeURIComponent(reminder)}`}
                target="_blank"
                rel="noopener"
                variant="secondary"
                block
              >
                Enviar recordatorio
              </ButtonAnchor>
            )}
            <form action={markClientInvoicesPaidAction}>
              <input type="hidden" name="client_id" value={client.id} />
              <SubmitButton pendingText="Guardando…">
                Marcar {pendingCount === 1 ? "pagada" : `las ${pendingCount} pagadas`}
              </SubmitButton>
            </form>
          </div>
        )}
      </Card>

      <Card>
        <form action={updateClientAction} className="space-y-4">
          <input type="hidden" name="id" value={client.id} />
          <Field label="Nombre" htmlFor="name">
            <Input id="name" name="name" required defaultValue={client.name} />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Teléfono" htmlFor="phone">
              <Input
                id="phone"
                name="phone"
                type="tel"
                defaultValue={client.phone ?? ""}
              />
            </Field>
            <Field label="Correo" htmlFor="email">
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={client.email ?? ""}
              />
            </Field>
          </div>
          <Field label="Dirección" htmlFor="address">
            <Input
              id="address"
              name="address"
              defaultValue={client.address ?? ""}
            />
          </Field>
          <fieldset>
            <legend className="text-sm font-semibold text-ink">Precios especiales</legend>
            <p className="mt-0.5 text-sm text-ink/55">
              Por unidad. Vacío = precio normal. Se usan al crear sus facturas.
            </p>
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {SIZES.map((sz) => (
                <Field key={sz} label={`Talla ${sz}`} htmlFor={`price_${sz}`}>
                  <Input
                    id={`price_${sz}`}
                    name={`price_${sz}`}
                    inputMode="numeric"
                    placeholder={catalog[sz] ? String(catalog[sz]) : ""}
                    defaultValue={client.prices?.[sz] ? String(client.prices[sz]) : ""}
                  />
                </Field>
              ))}
            </div>
          </fieldset>
          <Field label="Notas" htmlFor="notes">
            <Textarea
              id="notes"
              name="notes"
              rows={3}
              defaultValue={client.notes ?? ""}
            />
          </Field>
          <SubmitButton pendingText="Guardando…">Guardar cambios</SubmitButton>
        </form>
      </Card>

      <Card padded={false} className="mt-6 overflow-hidden">
        <CardHeader title="Facturas" className="mb-0 p-4 pb-2" />
        {invoices.length === 0 ? (
          <p className="px-4 pb-6 text-sm text-ink/60">
            Este cliente aún no tiene facturas.
          </p>
        ) : (
          <ul className="divide-y divide-ink/10">
            {invoices.map((o) => (
              <ListRow
                key={o.id}
                href={`/admin/pedidos/${o.id}/factura`}
                title={`Factura #${o.id.slice(0, 8)}`}
                value={formatCOP(Number(o.total))}
                meta={new Date(o.created_at).toLocaleDateString("es-CO", {
                  timeZone: "America/Bogota",
                })}
                badge={<StatusBadge status={o.status} />}
              />
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-6 border-red-200 bg-red-50/30">
        <h2 className="font-bold text-ink">Zona de peligro</h2>
        <p className="mt-1 text-sm text-ink/70">
          Al eliminar este cliente sus facturas se conservan, pero quedan sin
          cliente asociado (la información del cliente ya está copiada en cada
          factura).
        </p>
        <DeleteClientButton clientId={client.id} clientName={client.name} />
      </Card>
    </div>
  );
}
