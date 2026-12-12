import { createClientAction } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Alert, Card, Field, Input, PageHeader, Textarea } from "@/components/ui";

export const metadata = { title: "Nuevo cliente" };

export const dynamic = "force-dynamic";

export default async function NuevoCliente({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="max-w-xl">
      <PageHeader
        back={{ href: "/admin/clientes", label: "Clientes" }}
        title="Nuevo cliente"
      />

      {sp.error && (
        <Alert tone="error" className="mb-4">
          {sp.error}
        </Alert>
      )}

      <Card>
        <form action={createClientAction} className="space-y-4">
          {sp.next && <input type="hidden" name="next" value={sp.next} />}
          <Field label="Nombre" htmlFor="name">
            <Input
              id="name"
              name="name"
              required
              placeholder="Ej. Veterinaria Monkey"
              autoFocus
            />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Teléfono" htmlFor="phone">
              <Input id="phone" name="phone" type="tel" placeholder="Teléfono" />
            </Field>
            <Field label="Correo" htmlFor="email">
              <Input id="email" name="email" type="email" placeholder="Correo" />
            </Field>
          </div>
          <Field label="Dirección" htmlFor="address">
            <Input id="address" name="address" placeholder="Dirección" />
          </Field>
          <Field label="Notas" htmlFor="notes">
            <Textarea
              id="notes"
              name="notes"
              rows={3}
              placeholder="Notas (opcional)"
            />
          </Field>
          <SubmitButton pendingText="Creando…">Crear cliente</SubmitButton>
        </form>
      </Card>
    </div>
  );
}
