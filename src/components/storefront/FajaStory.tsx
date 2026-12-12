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

/**
 * The reading line: a step is in focus while its card crosses it. On desktop it
 * is the middle of the screen; on phones, where the picture is stuck on top, it
 * sits this far down the space left under it.
 */
const FOCUS_DESKTOP = 0.5;
const FOCUS_UNDER_STAGE = 0.45;

/**
 * The scroll story: a picture stays pinned while the step cards scroll past,
 * and it cross-fades to each step's picture. `images` has one entry per step;
 * `focus` is the part of a picture to keep when the stage crops it.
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
  // Photos are only fetched up to the step after the furthest one reached.
  const [reached, setReached] = useState(0);
  const stageEl = useRef<HTMLDivElement>(null);
  const cardEls = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const tops = new Float64Array(STEPS.length);
    const bottoms = new Float64Array(STEPS.length);
    let frame = 0;
    let current = 0;

    const measure = () => {
      frame = 0;
      const cards = cardEls.current;
      const stage = stageEl.current;
      const last = STEPS.length - 1;
      for (let i = 0; i <= last; i++) {
        const card = cards[i];
        if (!card) return;
        const rect = card.getBoundingClientRect();
        tops[i] = rect.top;
        bottoms[i] = rect.bottom;
      }
      const height = window.innerHeight;
      let focus = height * FOCUS_DESKTOP;
      if (!desktop.matches && stage) {
        const under = Math.min(stage.getBoundingClientRect().bottom, height);
        focus = under + (height - under) * FOCUS_UNDER_STAGE;
      }
      // A step holds while its card crosses the line; in the gap, the nearer card wins.
      let p = last;
      for (let i = 0; i <= last; i++) {
        if (focus <= bottoms[i]) {
          const gap = i > 0 ? tops[i] - bottoms[i - 1] : 0;
          p = focus >= tops[i] || i === 0 ? i : gap > 0 ? i - (tops[i] - focus) / gap : i;
          break;
        }
      }
      const nearest = Math.round(p);
      if (nearest !== current) {
        current = nearest;
        setActive(nearest);
        setReached((furthest) => Math.max(furthest, nearest));
      }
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

  return (
    <section
      aria-label="La faja paso a paso"
      className="mx-auto w-full max-w-6xl px-4 sm:px-6 md:grid md:grid-cols-2 md:gap-10 lg:gap-16"
    >
      {/* The picture stays put while the steps scroll past it. */}
      <div ref={stageEl} className="sticky top-[4.25rem] z-10 -mx-4 bg-cream px-4 pb-3 pt-2 sm:-mx-6 sm:px-6 md:top-24 md:mx-0 md:self-start md:bg-transparent md:p-0">
        {/* Square from md: the photos are about square, and a tall stage would crop them hard. */}
        <div className="relative h-[42svh] min-h-64 overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-card md:aspect-square md:h-auto md:max-h-[calc(100svh-8rem)]">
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
                    "object-cover transition-opacity duration-500 ease-out motion-reduce:transition-none",
                    // Earlier pictures stay solid underneath, so a fade never dips to the empty stage.
                    i <= active ? "opacity-100" : "opacity-0",
                  )}
                />
              ),
          )}

          <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-ink/65 shadow-sm">
            {label}
          </p>
          <ol aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-2">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className={cn(
                  "h-1.5 w-1.5 rounded-full transition",
                  i === active ? "scale-150 bg-brand-orange" : "bg-ink/20",
                )}
              />
            ))}
          </ol>
        </div>
      </div>

      <ol className="relative">
        {STEPS.map(({ Icon, kicker, title, body, link }, i) => (
          <li
            key={title}
            aria-current={i === active ? "step" : undefined}
            className="flex min-h-[56svh] items-center md:min-h-[82svh]"
          >
            <article
              ref={(el) => {
                cardEls.current[i] = el;
              }}
              className={cn(
                "w-full rounded-3xl border bg-white p-5 transition duration-300 sm:p-7",
                i === active ? "border-brand-orange/40 shadow-card" : "border-ink/10",
              )}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-orange/12 text-brand-orange-dark">
                  <Icon className="h-6 w-6" />
                </span>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-orange-dark">
                  <span className="text-ink/60">
                    {i + 1}/{STEPS.length}
                  </span>{" "}
                  {kicker}
                </p>
              </div>
              <h2 className="mt-4 text-2xl font-bold leading-tight text-ink sm:text-3xl">{title}</h2>
              <p className="mt-3 text-base leading-relaxed text-ink/70">{body}</p>
              {link && (
                <Link
                  href={link.href}
                  className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-brand-orange-dark transition hover:text-brand-orange"
                >
                  {link.label}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              )}
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
