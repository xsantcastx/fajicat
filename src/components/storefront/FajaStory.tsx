"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { cn } from "@/components/ui";
import {
  ArrowRightIcon,
  BowlIcon,
  BreatheIcon,
  ConeIcon,
  FajaIcon,
  MoveIcon,
  RulerIcon,
  ShieldStitchIcon,
} from "@/components/brand/icons";

type Step = {
  Icon: ComponentType<{ className?: string }>;
  kicker: string;
  title: string;
  body: string;
  link?: { href: string; label: string };
};

// Order matters: the page passes one picture per step, in this order.
const STEPS: Step[] = [
  {
    Icon: ConeIcon,
    kicker: "Después de la cirugía",
    title: "Lo importante: que no toque sus puntos",
    body: "Tras una esterilización u otra cirugía en el torso, tu mascota va a querer lamer y morder la herida. Lo habitual es el cono isabelino, que le cubre la cabeza: le cuesta comer, choca con todo y no logra descansar.",
  },
  {
    Icon: FajaIcon,
    kicker: "El cambio",
    title: "Adiós al cono, hola faja",
    body: "La faja Fajicat cubre solo lo que hay que cubrir. Se ajusta al torso como una segunda piel y deja libres la cabeza, las patas y la cola.",
  },
  {
    Icon: ShieldStitchIcon,
    kicker: "Protección",
    title: "Cubre la herida",
    body: "Cubre puntos y heridas del torso para que no los lama ni los muerda: una barrera suave entre la herida y su lengua.",
  },
  {
    Icon: BowlIcon,
    kicker: "Cara libre",
    title: "Come y bebe normal",
    body: "Nada le estorba en la cara: llega a su plato y a su agua sin ayuda, y ve todo lo que pasa a su alrededor.",
  },
  {
    Icon: MoveIcon,
    kicker: "Movimiento",
    title: "Camina y duerme cómodo",
    body: "Pasa por las puertas sin chocar con todo y se acomoda en su cama, en su postura favorita.",
  },
  {
    Icon: BreatheIcon,
    kicker: "La tela",
    title: "Suave, transpirable y fácil de lavar",
    body: "Fresca sobre la piel, pensada para usarse durante toda la recuperación. Se lava a mano o en ciclo suave con agua fría y se seca a la sombra.",
  },
  {
    Icon: RulerIcon,
    kicker: "La talla",
    title: "Dos medidas y listo",
    body: "Mide el largo de la espalda y el contorno del pecho. Con esas dos medidas, la guía de tallas te dice cuál pedir, de XS a XL.",
    link: { href: "/productos", label: "Ver fajas y guía de tallas" },
  },
];

/** Scroll distance each step holds the screen, as a share of the viewport height. */
const STEP_SCROLL = 0.6;

/**
 * Pinned scroll story ("scrollytelling"): the whole stage, picture and text,
 * stays on screen while the page scrolls, and each step replaces the last like
 * the next slide of a presentation. `images` has one entry per step; `focus`
 * is the part of a picture to keep when the stage crops it.
 */
export function FajaStory({
  images,
  label,
}: {
  images: readonly { src: string; focus?: string }[];
  /** Shown over the stage: says what kind of pictures these are. */
  label: string;
}) {
  const [active, setActive] = useState(0);
  const [within, setWithin] = useState(0);
  // Photos are only fetched up to the step after the furthest one reached.
  const [reached, setReached] = useState(0);
  const track = useRef<HTMLElement>(null);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = track.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const run = rect.height - window.innerHeight;
      const p = run > 0 ? Math.min(Math.max(-rect.top / run, 0), 0.9999) : 0;
      const exact = p * STEPS.length;
      const i = Math.floor(exact);
      setActive(i);
      setWithin(exact - i);
      setReached((r) => Math.max(r, i));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  /** Jump to a step: scroll to the middle of its slice of the track. */
  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const run = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + run * ((i + 0.35) / STEPS.length);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section
      ref={track}
      aria-label="La faja paso a paso"
      className="relative"
      style={{ height: `calc(${STEPS.length * STEP_SCROLL * 100}svh + 100svh)` }}
    >
      <div className="sticky top-[4.25rem] flex h-[calc(100svh-4.25rem)] flex-col">
        <div className="mx-auto flex h-full w-full max-w-6xl flex-col gap-4 px-4 pb-4 pt-2 sm:px-6 md:grid md:grid-cols-2 md:items-center md:gap-12 md:py-8 lg:gap-16">
          {/* The picture: each step's photo fades in over the last with a slow push-in. */}
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-card md:aspect-square md:h-auto md:max-h-full md:flex-none">
            {images.map(
              ({ src, focus }, i) =>
                i <= reached + 1 && (
                  <Image
                    key={i}
                    src={src}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 100vw, (max-width: 1152px) 50vw, 560px"
                    preload={i === 0}
                    loading="eager"
                    style={focus ? { objectPosition: focus } : undefined}
                    className={cn(
                      "object-cover transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none",
                      i === active ? "scale-100 opacity-100" : i < active ? "scale-100 opacity-0" : "scale-110 opacity-0",
                    )}
                  />
                ),
            )}
            <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink/70 shadow-sm">
              {label}
            </p>
          </div>

          {/* The text: every step is in the page; only the current one shows, the rest slide out. */}
          <div className="shrink-0">
            <ol className="grid [grid-template-areas:'s'] *:[grid-area:s]">
              {STEPS.map(({ Icon, kicker, title, body, link }, i) => (
                <li
                  key={title}
                  aria-current={i === active ? "step" : undefined}
                  aria-hidden={i !== active}
                  inert={i !== active}
                  className={cn(
                    "transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none",
                    i === active
                      ? "translate-y-0 opacity-100"
                      : i < active
                        ? "pointer-events-none -translate-y-6 opacity-0"
                        : "pointer-events-none translate-y-6 opacity-0",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-orange/12 text-brand-orange-dark">
                      <Icon className="h-6 w-6" />
                    </span>
                    <p className="text-sm font-semibold text-brand-orange-dark">
                      <span className="text-ink/60">
                        Paso {i + 1} de {STEPS.length}
                      </span>{" "}
                      · {kicker}
                    </p>
                  </div>
                  <h2 className="mt-3 text-2xl font-bold leading-tight text-ink sm:text-4xl">{title}</h2>
                  <p className="mt-2 text-base leading-relaxed text-ink/70 sm:mt-4 sm:text-lg">{body}</p>
                  {link && (
                    <Link
                      href={link.href}
                      className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-brand-orange-dark transition hover:text-brand-orange"
                    >
                      {link.label}
                      <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                  )}
                </li>
              ))}
            </ol>

            {/* Slide counter: one segment per step, the current one fills as you scroll. Tap to jump. */}
            <div className="mt-4 flex gap-1.5 sm:mt-8" role="group" aria-label="Ir a un paso">
              {STEPS.map((step, i) => (
                <button
                  key={step.title}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Paso ${i + 1}: ${step.title}`}
                  aria-current={i === active ? "step" : undefined}
                  className="group flex h-10 flex-1 items-center focus-visible:outline-none"
                >
                  <span className="relative block h-1.5 w-full overflow-hidden rounded-full bg-ink/12 group-focus-visible:ring-2 group-focus-visible:ring-brand-orange">
                    <span
                      className="absolute inset-y-0 left-0 rounded-full bg-brand-orange"
                      style={{ width: i < active ? "100%" : i === active ? `${Math.max(within, 0.08) * 100}%` : "0%" }}
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
