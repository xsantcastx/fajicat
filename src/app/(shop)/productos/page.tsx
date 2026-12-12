import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/storefront/ProductCard";
import { EmptyState } from "@/components/ui";
import { Reveal } from "@/components/motion";

// Cards visible on first paint (two rows on phones, one row on desktop) fade in
// with CSS so they never wait for JavaScript; the rest reveal on scroll.
const ABOVE_FOLD = 4;

export const metadata: Metadata = {
  title: "Fajas postquirúrgicas para gatos y perros | Comprar en Colombia | Fajicat",
  description:
    "Compra fajas postquirúrgicas para gatos y perros, tallas XS a XL. Alternativa al cono isabelino. Pago con MercadoPago o WhatsApp y envío a toda Colombia.",
  alternates: { canonical: "/productos" },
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
          {products.map((p, i) =>
            i < ABOVE_FOLD ? (
              <div
                key={p.id}
                className="min-w-0 animate-fade-up"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <ProductCard product={p} />
              </div>
            ) : (
              <Reveal key={p.id} delay={(i % 4) * 0.05} className="min-w-0">
                <ProductCard product={p} />
              </Reveal>
            ),
          )}
        </div>
      )}
    </section>
  );
}
