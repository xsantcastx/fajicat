import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatCOP } from "@/lib/format";
import {
  Alert,
  Badge,
  ButtonLink,
  Card,
  PageHeader,
  type Tone,
} from "@/components/ui";

export const metadata = { title: "Productos" };

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  name: string;
  status: string;
  base_price: number | string;
  variants: { stock_qty: number }[] | null;
};

const totalStock = (p: Row) => (p.variants ?? []).reduce((s, v) => s + v.stock_qty, 0);

function StockBadge({ p }: { p: Row }) {
  if ((p.variants ?? []).length === 0) return null;
  const n = totalStock(p);
  return n === 0 ? (
    <Badge tone="danger">Agotado</Badge>
  ) : (
    <span className="text-sm text-ink/60">{n} u.</span>
  );
}

const PRODUCT_STATUS: Record<string, { label: string; tone: Tone }> = {
  draft: { label: "Borrador", tone: "neutral" },
  active: { label: "Activo", tone: "success" },
  archived: { label: "Archivado", tone: "warning" },
};

function ProductStatus({ status }: { status: string }) {
  const s = PRODUCT_STATUS[status] ?? { label: status, tone: "neutral" as Tone };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export default async function AdminProductos({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("id, name, status, base_price, variants:product_variants(stock_qty)")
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
      {sp.deleted && (
        <Alert tone="success" className="mb-4">
          Producto eliminado.
        </Alert>
      )}
      {sp.error && (
        <Alert tone="error" className="mb-4">
          {sp.error}
        </Alert>
      )}
      <Card padded={false} className="animate-fade-up overflow-hidden [animation-delay:60ms]">
        {/* Mobile: cards */}
        <ul className="divide-y divide-ink/10 sm:hidden">
          {products.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin/productos/${p.id}`}
                className="group flex min-h-16 items-center justify-between gap-3 p-4 transition-colors hover:bg-cream active:bg-ink/5"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{p.name}</p>
                  <p className="text-sm text-ink/60">
                    {formatCOP(Number(p.base_price))}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <div className="flex flex-col items-end gap-1">
                    <ProductStatus status={p.status} />
                    <StockBadge p={p} />
                  </div>
                  <span
                    className="text-brand-orange transition-transform motion-safe:group-hover:translate-x-0.5"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </div>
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
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {products.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-cream">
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
                    <StockBadge p={p} />
                  </td>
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
