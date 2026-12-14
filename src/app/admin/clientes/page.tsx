import { createClient } from "@/lib/supabase/server";
import { ClientsTable, type ClientRow } from "@/components/admin/ClientsTable";
import { Alert, ButtonLink, PageHeader } from "@/components/ui";

export const metadata = { title: "Clientes" };

export const dynamic = "force-dynamic";

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; deleted?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("clients")
    .select("id, name, phone, email")
    .order("name");
  const clients = (data ?? []) as ClientRow[];

  return (
    <div>
      <PageHeader
        className="mb-0"
        title="Clientes"
        actions={
          <ButtonLink href="/admin/clientes/nuevo" block>
            + Nuevo cliente
          </ButtonLink>
        }
      />

      {sp.created && (
        <Alert tone="success" className="mt-4">
          Cliente <b>{decodeURIComponent(sp.created)}</b> creado.
        </Alert>
      )}
      {sp.deleted && (
        <Alert tone="info" className="mt-4">
          Cliente eliminado.
        </Alert>
      )}

      <ClientsTable clients={clients} />
    </div>
  );
}
