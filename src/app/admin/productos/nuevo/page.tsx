import { createClient } from "@/lib/supabase/server";
import { createProduct } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import {
  Alert,
  Card,
  Field,
  Input,
  PageHeader,
  Select,
  Textarea,
} from "@/components/ui";

export const metadata = { title: "Nuevo producto" };

export const dynamic = "force-dynamic";

type Cat = { id: string; name: string };

export default async function NuevoProducto({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, name")
    .order("position");
  const categories = (data ?? []) as Cat[];

  return (
    <div className="max-w-xl">
      <PageHeader
        back={{ href: "/admin/productos", label: "Productos" }}
        title="Nuevo producto"
      />
      {sp.error && (
        <Alert tone="error" className="mb-4">
          {sp.error}
        </Alert>
      )}
      <Card>
        <form action={createProduct} className="space-y-4">
          <Field label="Nombre" htmlFor="name">
            <Input id="name" name="name" required placeholder="Nombre" />
          </Field>
          <Field label="Descripción" htmlFor="description">
            <Textarea
              id="description"
              name="description"
              rows={4}
              placeholder="Descripción"
            />
          </Field>
          <Field label="Precio base (COP)" htmlFor="base_price">
            <Input
              id="base_price"
              name="base_price"
              type="number"
              inputMode="numeric"
              min="0"
              required
              placeholder="Precio base (COP)"
            />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Categoría" htmlFor="category_id">
              <Select id="category_id" name="category_id" defaultValue="">
                <option value="">Sin categoría</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Estado" htmlFor="status">
              <Select id="status" name="status" defaultValue="draft">
                <option value="draft">Borrador</option>
                <option value="active">Activo</option>
                <option value="archived">Archivado</option>
              </Select>
            </Field>
          </div>
          <details className="rounded-xl border border-ink/10 px-4">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-ink/70">
              Avanzado
            </summary>
            <div className="pb-4">
              <Field
                label="Slug"
                htmlFor="slug"
                hint="Dirección web del producto. Déjalo vacío para crearlo del nombre."
              >
                <Input id="slug" name="slug" placeholder="Slug (opcional)" />
              </Field>
            </div>
          </details>
          <SubmitButton pendingText="Creando…">Crear</SubmitButton>
        </form>
      </Card>
    </div>
  );
}
