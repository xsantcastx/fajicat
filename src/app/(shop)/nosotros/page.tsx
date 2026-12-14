import Image from "next/image";
import type { Metadata } from "next";
import { ButtonAnchor, ButtonLink } from "@/components/ui";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion";
import {
  ArrowRightIcon,
  FajaIcon,
  HeartStitchIcon,
  IconBadge,
  PawSolid,
  PinIcon,
  RulerIcon,
  ShieldStitchIcon,
  StitchLine,
  WhatsAppIcon,
} from "@/components/brand/icons";

export const metadata: Metadata = {
  title: "Nosotros | Fajicat, fajas postquirúrgicas hechas en Medellín",
  description:
    "Conoce a Fajicat: fajas postquirúrgicas hechas con cariño en Medellín para que tu gato o perro se recupere sin el cono. Envíos a toda Colombia.",
  alternates: { canonical: "/nosotros" },
};

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";

const VALUES = [
  {
    Icon: ShieldStitchIcon,
    tone: "orange" as const,
    title: "Protección primero",
    text: "Cada faja existe para una cosa: que la herida sane sin que tu mascota la toque.",
  },
  {
    Icon: HeartStitchIcon,
    tone: "green" as const,
    title: "Bienestar de verdad",
    text: "Una recuperación con menos estrés: que coma, duerma y se sienta en casa.",
  },
  {
    Icon: RulerIcon,
    tone: "blue" as const,
    title: "Talla a talla",
    text: "De XS a XL, para gatos y perros. Si dudas, te ayudamos a medir.",
  },
];

export default function NosotrosPage() {
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    "¡Hola Fajicat! Quiero saber más.",
  )}`;

  return (
    <div className="overflow-hidden">
      {/* Intro */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-8 sm:px-6 sm:pt-14 md:grid-cols-2 md:gap-14 md:pb-20">
        <div className="text-center md:text-left">
          <span className="inline-flex animate-fade-up items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-brand-orange-dark">
            <PawSolid className="h-4 w-4" />
            Nosotros
          </span>
          <h1 className="mt-4 animate-fade-up text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-5xl [animation-delay:60ms]">
            Cuidamos la recuperación de{" "}
            <span className="relative inline-block font-script font-normal text-brand-orange">
              quienes más quieres
              <StitchLine className="absolute -bottom-2 left-0 h-3 w-full text-brand-green" />
            </span>
          </h1>
          <p className="mt-7 animate-fade-up text-base leading-relaxed text-ink/70 sm:text-lg [animation-delay:120ms]">
            Fajicat nace en Medellín del amor por los animales y de algo que
            vimos muchas veces: mascotas recién operadas, tristes y
            desorientadas dentro de un cono. Quisimos darles otra opción.
          </p>
          <p className="mt-4 animate-fade-up leading-relaxed text-ink/70 [animation-delay:180ms]">
            Diseñamos fajas postquirúrgicas suaves que cubren la herida y dejan
            libre todo lo demás, para que tu gato o perro se recupere tranquilo
            y tú también.
          </p>
          <p className="mt-6 flex animate-fade-up items-center justify-center gap-2 text-sm font-medium text-ink/55 md:justify-start [animation-delay:240ms]">
            <PinIcon className="h-4 w-4 text-brand-orange" />
            Medellín · Envíos a toda Colombia
          </p>
        </div>

        <div className="group relative mx-auto w-full max-w-sm animate-fade-up [animation-delay:120ms]">
          <div aria-hidden className="absolute -left-3 -top-3 h-full w-full rounded-[2.5rem] border-2 border-dashed border-brand-green/50" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] shadow-float">
            <Image
              src="/gallery/p12.jpg"
              alt="Gata tricolor sentada en el sofá con su faja Fajicat azul de gatitos"
              fill
              className="object-cover object-[28%_center] transition-transform duration-700 motion-safe:group-hover:scale-[1.04]"
              sizes="(max-width: 768px) 90vw, 380px"
            />
          </div>
        </div>
      </section>

      {/* Mission strip */}
      <section className="bg-ink px-5 py-14 text-center text-white sm:px-6 sm:py-20">
        <Reveal>
        <FajaIcon className="mx-auto h-10 w-10 text-brand-orange" />
        <p className="mx-auto mt-6 max-w-3xl text-2xl font-semibold leading-snug sm:text-3xl">
          Creemos que la recuperación de una mascota debe sentirse como estar
          en casa,{" "}
          <span className="font-script font-normal text-brand-orange">no como un castigo.</span>
        </p>
        </Reveal>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
        <Reveal>
          <h2 className="text-center text-3xl font-bold text-ink sm:text-4xl">Lo que nos mueve</h2>
        </Reveal>
        <RevealGroup className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {VALUES.map(({ Icon, tone, title, text }) => (
            <RevealItem key={title} className="rounded-3xl bg-white p-6 shadow-card sm:p-7">
              <IconBadge tone={tone}>
                <Icon className="h-6 w-6" />
              </IconBadge>
              <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{text}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* Second photo + CTA */}
      <section className="bg-white px-5 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-14">
          <Reveal className="group order-2 mx-auto w-full max-w-md md:order-1">
          <div className="relative aspect-[1/1] w-full overflow-hidden rounded-full shadow-float ring-8 ring-cream">
            <Image
              src="/gallery/p22.jpg"
              alt="Gatito de ojos azules recostado con su faja Fajicat de mariposas"
              fill
              className="object-cover object-[70%_center] transition-transform duration-700 motion-safe:group-hover:scale-[1.04]"
              sizes="(max-width: 768px) 90vw, 450px"
            />
          </div>
          </Reveal>
          <Reveal delay={0.08} className="order-1 text-center md:order-2 md:text-left">
            <h2 className="text-3xl font-bold leading-tight text-ink sm:text-4xl">
              Estamos para acompañarte
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink/70">
              ¿No sabes qué talla pedir o cuánto tiempo debe usarla? Escríbenos.
              Te respondemos personalmente y te ayudamos a elegir
              la faja correcta para tu mascota.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
              <ButtonLink href="/productos" size="lg">
                Ver productos
                <ArrowRightIcon className="h-5 w-5" />
              </ButtonLink>
              <ButtonAnchor href={waLink} target="_blank" rel="noopener noreferrer" variant="secondary" size="lg">
                <WhatsAppIcon className="h-5 w-5 text-[#1faa53]" />
                Escríbenos
              </ButtonAnchor>
            </div>
        </Reveal>
        </div>
      </section>
    </div>
  );
}
