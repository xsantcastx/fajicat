import type { Metadata } from "next";
import { Gallery } from "@/components/storefront/Gallery";
import { PageIntro } from "@/components/storefront/PageIntro";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd, galleryLd } from "@/lib/seo";
import { ButtonAnchor } from "@/components/ui";
import {
  ArrowRightIcon,
  InstagramIcon,
  WhatsAppIcon,
} from "@/components/brand/icons";
import {
  GALLERY_PHOTOS,
  GALLERY_VIDEOS,
  getInstagramGallery,
  mixedGallery,
} from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Galería: gatos y perros con su faja postquirúrgica | Fajicat",
  description:
    "Fotos y videos reales de gatos y perros en Colombia recuperándose de su cirugía o esterilización con la faja Fajicat, sin el cono isabelino.",
  alternates: { canonical: "/galeria" },
  openGraph: { images: ["/gallery/p08.jpg"] },
};

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";

// Re-read approved Instagram items every 5 min (approving also revalidates).
export const revalidate = 300;

export default async function GaleriaPage() {
  const ig = await getInstagramGallery();
  const igPhotos = ig.filter((i) => !i.video);
  const igVideos = ig.filter((i) => i.video);
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    "¡Hola Fajicat! Les comparto la foto de mi mascota con su faja.",
  )}`;

  return (
    <main className="flex flex-col">
      <JsonLd data={galleryLd([...igPhotos, ...GALLERY_PHOTOS])} />
      <JsonLd data={breadcrumbLd([{ name: "Galería", path: "/galeria" }])} />
      <PageIntro
        eyebrow="Galería"
        title="Pacientes Fajicat"
        description="Gatos y perros reales, recién operados, recuperándose en casa con su faja y sin el cono. Fotos que nos envía nuestra comunidad."
      />

      {/* Grid */}
      <section className="mx-auto w-full max-w-6xl px-3 pb-16 sm:px-6 sm:pb-24">
        <Gallery
          mixed={[...ig, ...mixedGallery()]}
          photos={[...igPhotos, ...GALLERY_PHOTOS]}
          videos={[...igVideos, ...GALLERY_VIDEOS]}
        />
      </section>

      {/* Share yours */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-center text-white sm:px-14 sm:py-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-3 rounded-[1.6rem] border-2 border-dashed border-white/12"
          />
          <div className="relative">
            <h2 className="text-2xl font-bold sm:text-3xl">
              ¿Tu mascota usó Fajicat?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-white/75">
              Envíanos su foto o etiquétanos en Instagram. Nos encanta ver cómo
              se recuperan.
            </p>
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <ButtonAnchor
                href="https://instagram.com/faji_cat"
                target="_blank"
                rel="noopener noreferrer"
                size="lg"
              >
                <InstagramIcon className="h-5 w-5" />
                @faji_cat
              </ButtonAnchor>
              <ButtonAnchor
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="lg"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Enviar por WhatsApp
              </ButtonAnchor>
            </div>
            <div className="mt-6">
              <Link
                  href="/productos"
                  className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white/85 transition hover:bg-white/10 hover:text-white"
                >
                Ver las fajas
                <ArrowRightIcon className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
