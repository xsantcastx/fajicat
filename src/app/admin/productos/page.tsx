import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatCOP } from "@/lib/format";
import {
  Badge,
  ButtonLink,
  Card,
  PageHeader,
  type Tone,
} from "@/components/ui";

export const dynamic = "force-dynamic";

type Row = { id: string; name: string; status: string; base_price: number | string };

const PRODUCT_STATUS: Record<string, { label: string; tone: Tone }> = {
  draft: { label: "Borrador", tone: "neutral" },
  active: { label: "Activo", tone: "success" },
  archived: { label: "Archivado", tone: "warning" },
};

function ProductStatus({ status }: { status: string }) {
  const s = PRODUCT_STATUS[status] ?? { label: status, tone: "neutral" as Tone };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export default async function AdminProductos() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("id, name, status, base_price")
    .order("created_at", { ascending: false });
  const products = (data ?? []) as Row[];

  return (
    <div>
      <PageHeader
        title="Productos"
        actions={
          <ButtonLink href="/admin/productos/nuevo" block>
            + Nuevo producto
          </ButtonLink>
        }
      />
      <Card padded={false} className="overflow-hidden">
        {/* Mobile: cards */}
        <ul className="divide-y divide-ink/10 sm:hidden">
          {products.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin/productos/${p.id}`}
                className="flex min-h-16 items-center justify-between gap-3 p-4 hover:bg-cream active:bg-cream"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{p.name}</p>
                  <p className="text-sm text-ink/60">
                    {formatCOP(Number(p.base_price))}
                  </p>
                </div>
                <ProductStatus status={p.status} />
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop: table */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full text-sm">
            <thead className="bg-cream text-left text-ink/60">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Precio base</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-cream">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/productos/${p.id}`}
                      className="font-medium text-ink hover:text-brand-orange"
                    >
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{formatCOP(Number(p.base_price))}</td>
                  <td className="px-4 py-3">
                    <ProductStatus status={p.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {products.length === 0 && (
          <p className="px-4 py-8 text-center text-ink/60">
            No hay productos. Crea el primero.
          </p>
        )}
      </Card>
    </div>
  );
}
