import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  updateProduct,
  addVariant,
  updateVariant,
} from "@/app/admin/actions";
import { ImageManager } from "@/components/admin/ImageManager";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";
import { DeleteVariantButton } from "@/components/admin/DeleteVariantButton";
import {
  Alert,
  Card,
  CardHeader,
  Field,
  Input,
  PageHeader,
  Select,
  Textarea,
} from "@/components/ui";

export const metadata = { title: "Producto" };

export const dynamic = "force-dynamic";

type Variant = {
  id: string;
  size: string;
  price: number | string | null;
  stock_qty: number;
  position: number;
};
type Img = { id: string; url: string };
type Cat = { id: string; name: string };

export default async function EditProduct({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: product } = await supabase
    .from("products")
    .select("*, variants:product_variants(*), images:product_images(id, url)")
    .eq("id", id)
    .maybeSingle();
  if (!product) notFound();

  const { data: catData } = await supabase
    .from("categories")
    .select("id, name")
    .order("position");
  const categories = (catData ?? []) as Cat[];
  const variants = ((product.variants ?? []) as Variant[])
    .slice()
    .sort((a, b) => a.position - b.position);
  const images = (product.images ?? []) as Img[];

  return (
    <div className="max-w-2xl space-y-4 sm:space-y-6">
      <PageHeader
        className="mb-0"
        back={{ href: "/admin/productos", label: "Productos" }}
        title="Editar producto"
        description={product.name}
      />

      {sp.saved && <Alert tone="success">Cambios guardados.</Alert>}
      {sp.error && <Alert tone="error">{sp.error}</Alert>}

      <Card>
        <form action={updateProduct} className="space-y-4">
          <input type="hidden" name="id" value={product.id} />
          <Field label="Nombre" htmlFor="name">
            <Input id="name" name="name" defaultValue={product.name} />
          </Field>
          <Field label="Descripción" htmlFor="description">
            <Textarea
              id="description"
              name="description"
              rows={4}
              defaultValue={product.description ?? ""}
            />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Precio base (COP)" htmlFor="base_price">
              <Input
                id="base_price"
                name="base_price"
                type="number"
                inputMode="numeric"
                min="0"
                defaultValue={Number(product.base_price)}
              />
            </Field>
            <Field label="Categoría" htmlFor="category_id">
              <Select
                id="category_id"
                name="category_id"
                defaultValue={product.category_id ?? ""}
              >
                <option value="">Sin categoría</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
            <Field label="Estado" htmlFor="status">
              <Select id="status" name="status" defaultValue={product.status}>
                <option value="draft">Borrador</option>
                <option value="active">Activo</option>
                <option value="archived">Archivado</option>
              </Select>
            </Field>
            <label
              htmlFor="featured"
              className="flex min-h-11 items-center gap-3 text-sm font-medium text-ink/80"
            >
              <input
                id="featured"
                type="checkbox"
                name="featured"
                defaultChecked={product.featured}
                className="h-5 w-5 accent-brand-orange"
              />
              Destacado
            </label>
          </div>
          <SubmitButton>Guardar</SubmitButton>
        </form>
      </Card>

      <Card>
        <CardHeader title="Imágenes" className="mb-4" />
        <ImageManager productId={product.id} images={images} />
      </Card>

      <Card>
        <CardHeader title="Tallas / variantes" className="mb-4" />
        <div className="space-y-3">
          {variants.map((v) => (
            <div
              key={v.id}
              className="space-y-3 rounded-xl border border-ink/10 p-3 sm:border-0 sm:p-0"
            >
              <form
                action={updateVariant}
                className="grid grid-cols-2 gap-3 sm:grid-cols-[4rem_1fr_1fr_auto] sm:items-end"
              >
                <input type="hidden" name="id" value={v.id} />
                <input type="hidden" name="product_id" value={product.id} />
                <div className="col-span-2 sm:col-span-1">
                  <span className="block text-sm text-ink/60">Talla</span>
                  <span className="flex min-h-11 items-center text-base font-semibold text-ink">
                    {v.size}
                  </span>
                </div>
                <Field label="Precio" htmlFor={`price-${v.id}`}>
                  <Input
                    id={`price-${v.id}`}
                    name="price"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    defaultValue={v.price == null ? "" : Number(v.price)}
                  />
                </Field>
                <Field label="Stock" htmlFor={`stock-${v.id}`}>
                  <Input
                    id={`stock-${v.id}`}
                    name="stock_qty"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    defaultValue={v.stock_qty}
                  />
                </Field>
                <div className="col-span-2 sm:col-span-1">
                  <SubmitButton variant="success" size="md">
                    Guardar
                  </SubmitButton>
                </div>
              </form>
              <DeleteVariantButton
                variantId={v.id}
                productId={product.id}
                size={v.size}
              />
            </div>
          ))}
        </div>
        <form
          action={addVariant}
          className="mt-5 grid grid-cols-2 gap-3 border-t border-ink/10 pt-5 sm:grid-cols-[6rem_1fr_1fr_auto] sm:items-end"
        >
          <input type="hidden" name="product_id" value={product.id} />
          <Field label="Talla" htmlFor="new-size" className="col-span-2 sm:col-span-1">
            <Input id="new-size" name="size" required placeholder="XS" />
          </Field>
          <Field label="Precio" htmlFor="new-price">
            <Input
              id="new-price"
              name="price"
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="(base)"
            />
          </Field>
          <Field label="Stock" htmlFor="new-stock">
            <Input
              id="new-stock"
              name="stock_qty"
              type="number"
              inputMode="numeric"
              min="0"
              defaultValue={0}
            />
          </Field>
          <div className="col-span-2 sm:col-span-1">
            <SubmitButton size="md" pendingText="Agregando…">
              Agregar talla
            </SubmitButton>
          </div>
        </form>
      </Card>

      <DeleteProductButton productId={product.id} productName={product.name} />
    </div>
  );
}
