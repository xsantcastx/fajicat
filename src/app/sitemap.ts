import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";
import { GALLERY_TEASER } from "@/lib/gallery";
import { SITE_URL as BASE } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const now = new Date();

  const productUrls: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${BASE}/productos/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
    images: p.images.map((i) => i.url),
  }));

  const page = (
    path: string,
    priority: number,
    changeFrequency: "weekly" | "monthly" | "yearly",
    images?: string[],
  ) => ({ url: `${BASE}${path}`, lastModified: now, changeFrequency, priority, images });

  return [
    page("", 1, "weekly", [`${BASE}/hero.jpg`]),
    page("/productos", 0.9, "weekly"),
    ...productUrls,
    page("/como-funciona", 0.8, "monthly"),
    page("/galeria", 0.7, "weekly", GALLERY_TEASER.map((g) => `${BASE}${g.src}`)),
    page("/veterinarias", 0.7, "monthly"),
    page("/nosotros", 0.6, "monthly"),
    page("/faq", 0.6, "monthly"),
    page("/contacto", 0.5, "monthly"),
    page("/legal/envios-devoluciones", 0.3, "yearly"),
    page("/legal/terminos", 0.2, "yearly"),
    page("/legal/privacidad", 0.2, "yearly"),
  ];
}
