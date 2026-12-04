import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd, productLd } from "@/lib/seo";
import { SHIPPING_FEE } from "@/lib/shipping";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { AddToCart } from "@/components/storefront/AddToCart";
import { SizeGuide } from "@/components/storefront/SizeGuide";

export const revalidate = 60;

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

  return (
    // pb-28 leaves room for the phone sticky bar
    <section className="mx-auto max-w-5xl px-5 py-8 pb-28 sm:py-12 sm:pb-12">
      <JsonLd data={productLd(product, SHIPPING_FEE)} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Productos", path: "/productos" },
          { name: product.name, path: `/productos/${product.slug}` },
        ])}
      />
      <nav aria-label="Ruta" className="mb-4 text-sm text-ink/55 sm:mb-6">
        <ol className="flex min-w-0 items-center gap-2">
          <li>
            <Link href="/productos" className="inline-flex min-h-10 items-center hover:text-brand-orange">
              Productos
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li className="min-w-0 truncate font-medium text-ink/80" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>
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
