import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/storefront/ProductCard";
import { EmptyState } from "@/components/ui";
import { IntroFacts, PageIntro } from "@/components/storefront/PageIntro";

export const metadata: Metadata = {
  title: "Fajas postquirúrgicas para gatos y perros | Comprar en Colombia | Fajicat",
  description:
    "Compra fajas postquirúrgicas para gatos y perros, tallas XS a XL. Alternativa al cono isabelino. Pago con MercadoPago o WhatsApp y envío a toda Colombia.",
  alternates: { canonical: "/productos" },
};

export const revalidate = 60;

export default async function ProductosPage() {
  const products = await getProducts();

  // With only a few designs, show them bigger instead of a mostly empty grid.
  const few = products.length <= 2;

  return (
    <>
      <PageIntro
        eyebrow="Tienda"
        title="Elige la faja de"
        accent="tu mascota"
        description="Tela suave y transpirable que cubre la herida y deja libre todo lo demás, para que se recupere tranquilo en casa."
      >
        <IntroFacts items={["Tallas XS a XL", "Envío a toda Colombia", "Cambio de talla en 5 días"]} />
      </PageIntro>

      <section className={`mx-auto px-5 pb-16 sm:px-6 sm:pb-24 ${few ? "max-w-3xl" : "max-w-6xl"}`}>
        {products.length === 0 ? (
          <EmptyState>No hay productos disponibles por ahora.</EmptyState>
        ) : (
          <div
            className={
              few
                ? "grid grid-cols-2 gap-3 sm:gap-6"
                : "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4"
            }
          >
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
