import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/storefront/ProductCard";
import { EmptyState } from "@/components/ui";

export const metadata: Metadata = {
  title: "Productos — Fajicat",
  description: "Fajas postquirúrgicas para la recuperación de tu mascota.",
};

export const revalidate = 60;

export default async function ProductosPage() {
  const products = await getProducts();

  return (
    <section className="mx-auto max-w-5xl px-5 py-8 sm:py-12">
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">Productos</h1>
      <p className="mt-2 text-ink/60">
        Fajas postquirúrgicas para la recuperación de tu mascota.
      </p>

      {products.length === 0 ? (
        <div className="mt-10">
          <EmptyState>No hay productos disponibles por ahora.</EmptyState>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
