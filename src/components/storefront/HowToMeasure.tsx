"use client";

import Image from "next/image";
import * as m from "motion/react-m";
import { EASE_SOFT } from "@/components/motion";
import { cn } from "@/components/ui";

// Coordinates are in the photo's own pixels (600 × 414), so the lines stay on the cat at any width.
const BACK = "M160 84 Q300 52 446 146";
const VIEWPORT = { once: true, margin: "0px 0px -15% 0px" } as const;
const draw = (delay: number) => ({
  initial: { pathLength: 0, opacity: 0 },
  whileInView: { pathLength: 1, opacity: 1 },
  viewport: VIEWPORT,
  transition: { duration: 1.1, delay, ease: EASE_SOFT },
});
const pop = (delay: number) => ({
  initial: { opacity: 0, scale: 0.6 },
  whileInView: { opacity: 1, scale: 1 },
  viewport: VIEWPORT,
  transition: { duration: 0.35, delay, ease: EASE_SOFT },
});

export const MEASURES = [
  {
    key: "A",
    title: "Largo de espalda",
    text: "Desde la base del cuello hasta el inicio de la cola, siguiendo la línea de la espalda.",
  },
  {
    key: "B",
    title: "Contorno de pecho",
    text: "Rodea el tórax por la parte más ancha, justo detrás de las patas delanteras.",
  },
] as const;

/**
 * The size-guide picture: a cat in profile with the two measurements drawn on
 * it. The lines draw themselves the first time the picture scrolls into view.
 */
export function HowToMeasure({ className, withText = true }: { className?: string; withText?: boolean }) {
  return (
    <div className={cn("@container", className)}>
    <figure className={cn("grid gap-5", withText && "@2xl:grid-cols-[1.4fr_1fr] @2xl:items-center @2xl:gap-8")}>
      <div className="relative overflow-hidden rounded-3xl bg-[#3a3a3a] shadow-card">
        <Image
          src="/guia/gato-lateral.jpg"
          alt="Gato de perfil con las dos medidas marcadas: largo de espalda y contorno de pecho"
          width={600}
          height={414}
          sizes="(max-width: 768px) 92vw, 620px"
          className="h-auto w-full"
        />
        <svg viewBox="0 0 600 414" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {/* A: back length */}
          <m.path d={BACK} fill="none" stroke="#ee7f1a" strokeWidth="5" strokeLinecap="round" {...draw(0.15)} />
          <m.circle cx="160" cy="84" r="8" fill="#ee7f1a" stroke="#fff" strokeWidth="3" {...pop(0.1)} />
          <m.circle cx="446" cy="146" r="8" fill="#ee7f1a" stroke="#fff" strokeWidth="3" {...pop(1.15)} />
          <m.g {...pop(0.9)} style={{ transformOrigin: "300px 40px" }}>
            <rect x="222" y="20" width="156" height="38" rx="19" fill="#ee7f1a" />
            <text x="300" y="45" textAnchor="middle" fill="#fff" fontSize="19" fontWeight="700">A · Espalda</text>
          </m.g>

          {/* B: chest girth, a tape going round the ribs behind the front legs */}
          <m.ellipse cx="214" cy="186" rx="22" ry="86" fill="none" stroke="#8dbf3c" strokeWidth="5" strokeDasharray="2 10" strokeLinecap="round" {...draw(1.0)} />
          <m.path d="M214 100 A22 86 0 0 1 214 272" fill="none" stroke="#8dbf3c" strokeWidth="5" strokeLinecap="round" {...draw(1.2)} />
          <m.g {...pop(1.9)} style={{ transformOrigin: "300px 330px" }}>
            <rect x="222" y="310" width="172" height="38" rx="19" fill="#8dbf3c" />
            <text x="308" y="335" textAnchor="middle" fill="#1f2a12" fontSize="19" fontWeight="700">B · Pecho</text>
          </m.g>
        </svg>
      </div>

      {withText && (
        <ol className="grid gap-3">
          {MEASURES.map(({ key, title, text }) => (
            <li key={key} className="flex gap-3 rounded-2xl bg-white p-4 shadow-card">
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-bold",
                  key === "A" ? "bg-brand-orange text-white" : "bg-brand-green text-[#1f2a12]",
                )}
              >
                {key}
              </span>
              <span>
                <b className="block text-ink">{title}</b>
                <span className="text-sm leading-relaxed text-ink/70">{text}</span>
              </span>
            </li>
          ))}
          <li className="px-1 text-sm opacity-70">
            Usa una cinta métrica de costura, sin apretar. Si queda entre dos tallas, elige la más grande.
          </li>
        </ol>
      )}
    </figure>
    </div>
  );
}
