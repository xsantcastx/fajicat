import { existsSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/seo";
import { ButtonLink } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { ArrowRightIcon, PawSolid } from "@/components/brand/icons";
import { FajaStory } from "@/components/storefront/FajaStory";

// The picture check below reads public/ from disk, which only exists at build
// time on the host: this page must stay fully static. New pictures need a deploy.
export const dynamic = "force-static";

type StoryPhoto = { src: string; focus?: string };

/**
 * Real customer photos from the gallery, one per step of the story, in step
 * order. `focus` is the part to keep when the stage crops the photo.
 */
const CUSTOMER_PHOTOS: StoryPhoto[] = [
  { src: "/gallery/p24.jpg" }, // resting after surgery
  { src: "/gallery/p35.jpg", focus: "50% 30%" }, // sitting up in the faja
  { src: "/gallery/p18.jpg", focus: "30% 50%" }, // the faja covering the torso, from above
  { src: "/gallery/p05.jpg", focus: "70% 50%" }, // at the food bowl
  { src: "/gallery/p16.jpg", focus: "30% 50%" }, // walking
  { src: "/gallery/p29.jpg" }, // the fabric up close, asleep
  { src: "/gallery/p01.jpg", focus: "50% 20%" }, // standing
];

const STORY_FORMATS = ["webp", "jpg", "jpeg", "png"];

/**
 * Made-for-the-page pictures: public/como-funciona/paso-1 … paso-7. When all
 * of them are there they replace the customer photos.
 */
function customPictures(): StoryPhoto[] | null {
  const folder = path.join(process.cwd(), "public", "como-funciona");
  const found: StoryPhoto[] = [];
  for (let step = 1; step <= CUSTOMER_PHOTOS.length; step++) {
    const format = STORY_FORMATS.find((ext) => existsSync(path.join(folder, `paso-${step}.${ext}`)));
    if (!format) return null;
    found.push({ src: `/como-funciona/paso-${step}.${format}` });
  }
  return found;
}

export const metadata: Metadata = {
  title: "Cómo funciona la faja postquirúrgica | Paso a paso | Fajicat",
  description:
    "Mira paso a paso cómo funciona la faja postquirúrgica Fajicat, una alternativa al cono isabelino para heridas en el torso: qué cubre, por qué tu gato o perro come, duerme y se mueve normal, y cómo elegir su talla por su peso.",
  alternates: { canonical: "/como-funciona" },
};

export default function ComoFuncionaPage() {
  const custom = customPictures();
  return (
    <main className="flex flex-col">
      <JsonLd data={breadcrumbLd([{ name: "Cómo funciona", path: "/como-funciona" }])} />

      <header className="mx-auto w-full max-w-3xl px-4 pb-6 pt-8 text-center sm:px-6 sm:pb-10 sm:pt-14">
        <p className="inline-flex animate-fade-up items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-brand-orange-dark">
          <PawSolid className="h-4 w-4" />
          La faja paso a paso
        </p>
        <h1 className="mt-3 animate-fade-up text-3xl font-bold leading-tight text-ink [animation-delay:60ms] sm:text-5xl">
          Así funciona la faja Fajicat
        </h1>
        <p className="mt-4 animate-fade-up text-base leading-relaxed text-ink/70 [animation-delay:120ms] sm:text-lg">
          Baja por la página: te mostramos qué cubre, por qué es una alternativa al cono (siempre con el visto bueno de tu veterinario) y cómo
          elegir la talla{custom ? "" : ", con fotos reales de nuestros clientes"}.
        </p>
      </header>

      <FajaStory
        images={custom ?? CUSTOMER_PHOTOS}
        label={custom ? "Imagen ilustrativa" : "Foto real de un cliente"}
      />

      <section className="mx-auto w-full max-w-3xl px-4 py-14 text-center sm:px-6 sm:py-20">
        <Reveal>
          <h2 className="text-3xl font-bold leading-tight text-ink sm:text-4xl">
            Que sane tranquilo, <span className="text-brand-orange">sin el cono.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink/70 sm:text-lg">
            {custom ? "Las imágenes son ilustrativas. En la" : "Son fotos reales de nuestros clientes. En la"}{" "}
            <Link href="/galeria" className="font-semibold text-brand-orange-dark underline underline-offset-4">
              galería
            </Link>{" "}
            {custom ? "puedes ver gatos y perros reales con su faja." : "hay muchos más gatos y perros con su faja."}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <ButtonLink href="/productos" size="lg" block className="sm:w-auto">
              Elegir mi faja
              <ArrowRightIcon className="h-5 w-5" />
            </ButtonLink>
            <ButtonLink href="/faq" variant="secondary" size="lg" block className="sm:w-auto">
              Preguntas frecuentes
            </ButtonLink>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
