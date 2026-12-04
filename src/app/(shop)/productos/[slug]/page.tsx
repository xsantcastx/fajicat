import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { AddToCart } from "@/components/storefront/AddToCart";
import { SizeGuide } from "@/components/storefront/SizeGuide";

export const revalidate = 60;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Producto — Fajicat" };
  const title = `${product.name} | Faja postquirúrgica para mascotas | Fajicat`;
  const description = product.description ?? undefined;
  const image = product.images[0]?.url;
  return {
    title,
    description,
    alternates: { canonical: `/productos/${product.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      images: image ? [{ url: image, alt: product.images[0]?.alt ?? product.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const prices = product.variants.map((v) => v.price ?? product.base_price);
  const inStock = product.variants.some((v) => v.stock_qty > 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? undefined,
    brand: { "@type": "Brand", name: "Fajicat" },
    category: "Fajas postquirúrgicas para mascotas",
    image: product.images.map((i) => i.url),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "COP",
      lowPrice: prices.length ? Math.min(...prices) : product.base_price,
      highPrice: prices.length ? Math.max(...prices) : product.base_price,
      offerCount: Math.max(1, product.variants.length),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/productos/${product.slug}`,
      seller: { "@id": `${SITE_URL}/#organization` },
      eligibleRegion: { "@type": "Country", name: "Colombia" },
    },
  };

  return (
    // pb-28 leaves room for the phone sticky bar
    <section className="mx-auto max-w-5xl px-5 py-8 pb-28 sm:py-12 sm:pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <JsonLd
        data={breadcrumbLd([
          { name: "Productos", path: "/productos" },
          { name: product.name, path: `/productos/${product.slug}` },
        ])}
      />
      <div className="grid gap-8 sm:gap-10 md:grid-cols-2">
        <ProductGallery product={product} />
        <div className="min-w-0">
          {product.category && (
            <span className="text-sm font-medium text-brand-green-dark">
              {product.category.name}
            </span>
          )}
          <h1 className="mt-1 break-words text-2xl font-bold text-ink sm:text-3xl">{product.name}</h1>
          {product.description && (
            <p className="mt-4 break-words leading-relaxed text-ink/70">
              {product.description}
            </p>
          )}
          <div className="mt-8">
            <AddToCart product={product} />
          </div>
        </div>
      </div>
      <SizeGuide />
    </section>
  );
}
