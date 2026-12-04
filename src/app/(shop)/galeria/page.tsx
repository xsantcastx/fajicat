import type { Metadata } from "next";
import { Gallery } from "@/components/storefront/Gallery";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd, galleryLd } from "@/lib/seo";
import { ButtonAnchor } from "@/components/ui";
import {
  ArrowRightIcon,
  InstagramIcon,
  PawSolid,
  StitchLine,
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
      {/* Intro */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-brand-orange/12 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full bg-brand-blue/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-3xl px-5 pb-8 pt-12 text-center sm:px-6 sm:pt-16">
          <span className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-brand-orange-dark">
            <PawSolid className="h-4 w-4" />
            Galería
          </span>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-5xl">
            Pacientes Fajicat
          </h1>
          <StitchLine className="mx-auto mt-4 h-3 w-40 text-brand-orange" />
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink/70 sm:text-lg">
            Gatos y perros reales, recién operados, recuperándose en casa con su
            faja y sin el cono. Fotos que nos envía nuestra comunidad.
          </p>
        </div>
      </section>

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
