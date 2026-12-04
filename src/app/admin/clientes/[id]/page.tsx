import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateClientAction } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { DeleteClientButton } from "@/components/admin/DeleteClientButton";
import { formatCOP } from "@/lib/format";
import {
  Alert,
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

export const dynamic = "force-dynamic";

type Client = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
};

export default async function ClientePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("clients")
    .select("id, name, phone, email, address, notes")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const client = data as Client;

  const { data: invData, count: invoiceCount } = await supabase
    .from("orders")
    .select("id, created_at, total, status", { count: "exact" })
    .eq("client_id", id)
    .order("created_at", { ascending: false })
    .limit(20);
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
      {sp.error && (
        <Alert tone="error" className="mb-4">
          {sp.error}
        </Alert>
      )}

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
