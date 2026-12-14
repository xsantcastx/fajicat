"use client";

import { useId, useMemo } from "react";
import * as m from "motion/react-m";
import { SPRING_SOFT } from "@/components/motion";
import { CAT_ART } from "./catArt";

/** Faja colour per size [fabric, trim]: the cat visibly "changes suit" with the size. */
const SUIT: Record<string, [string, string]> = {
  XS: ["#f7c08a", "#e89a4a"],
  S: ["#f5a455", "#d97a1c"],
  M: ["#a9d46a", "#7fae3a"],
  L: ["#7fd0cb", "#3fa9a3"],
  XL: ["#b9a0e6", "#9a7fd6"],
};

/**
 * A tabby-and-white cat sitting three-quarter view on a pedestal, wearing the
 * Fajicat faja (neck to hips, legs through the leg holes), drawn after the
 * owner's reference photo. It idles like a cat: breathes, blinks (with an
 * occasional double blink), sways its tail segment by segment, twitches its
 * ears and looks around. It grows with `kg`, hops when the size changes, and
 * its faja takes the colour of `talla`. Idle motion is off under
 * prefers-reduced-motion. The art itself lives in `catArt.ts`.
 */
export function CatOnPedestal({ kg, talla, label }: { kg: number; talla: string; label: string }) {
  const id = "cat" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [suit, trim] = SUIT[talla] ?? SUIT.XL;
  const grow = 0.88 + Math.min(1, Math.max(0, (kg - 0.5) / 7.5)) * 0.18;
  const art = useMemo(() => ({ __html: CAT_ART.replaceAll("__ID__", id) }), [id]);

  return (
    <svg viewBox="0 0 320 340" className="w-full" role="img" aria-label={label}>
      <style>{`
        .${id}-suit { fill: ${suit}; transition: fill .35s ease; }
        .${id}-trim { stroke: ${trim}; transition: stroke .35s ease; }
        @media (prefers-reduced-motion: no-preference) {
          .${id}-body { animation: ${id}-breath 3.8s ease-in-out infinite; transform-box: view-box; transform-origin: 160px 278px; }
          .${id}-head { animation: ${id}-head 9s cubic-bezier(.645,.045,.355,1) infinite; transform-box: view-box; transform-origin: 122px 118px; }
          .${id}-eyes { animation: ${id}-blink 6.4s infinite; transform-box: fill-box; transform-origin: center; }
          .${id}-earL { animation: ${id}-ear 7.3s ease-in-out infinite; transform-box: fill-box; transform-origin: 80% 100%; }
          .${id}-earR { animation: ${id}-ear 5.9s ease-in-out -2s infinite reverse; transform-box: fill-box; transform-origin: 20% 100%; }
          .${id}-whiskers { animation: ${id}-whisk 6.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
          .${id}-t { animation: ${id}-tail 3.4s ease-in-out infinite; }
        }
        @keyframes ${id}-breath { 0%,100% { transform: scale(1,1) } 50% { transform: scale(1.01,1.018) } }
        @keyframes ${id}-head { 0%,18%,100% { transform: rotate(0) } 26%,44% { transform: rotate(-5deg) } 54%,60% { transform: rotate(0) } 68%,84% { transform: rotate(4deg) translateY(1px) } 92% { transform: rotate(0) } }
        @keyframes ${id}-blink { 0%,44%,50%,90%,93.5%,97%,100% { transform: scaleY(1) } 47% { transform: scaleY(.06) } 92% { transform: scaleY(.06) } 95.5% { transform: scaleY(.06) } }
        @keyframes ${id}-ear { 0%,60%,72%,100% { transform: rotate(0) } 63% { transform: rotate(-11deg) } 66% { transform: rotate(3deg) } 69% { transform: rotate(-7deg) } }
        @keyframes ${id}-whisk { 0%,44%,52%,100% { transform: rotate(0) } 48% { transform: rotate(-2deg) } }
        @keyframes ${id}-tail { 0%,100% { transform: rotate(-2.2deg) } 50% { transform: rotate(2.6deg) } }
      `}</style>

      {/* Pedestal with the weight on its front */}
      <ellipse cx="160" cy="332" rx="130" ry="7" fill="#333b3b" opacity="0.12" />
      <path d="M36 280 v36 c0 9 56 15 124 15 s124 -6 124 -15 v-36z" fill="#e3d8c8" />
      <path d="M36 280 v36 c0 9 56 15 124 15 v-51z" fill="#ece3d5" />
      <ellipse cx="160" cy="280" rx="124" ry="16" fill="#f7f2ea" stroke="#d6c8b4" strokeWidth="1.5" />
      <ellipse cx="165" cy="279" rx="95" ry="8" fill="#2b1d15" opacity="0.14" />
      <rect x="120" y="302" width="80" height="25" rx="7" fill="#1f2525" />
      <text x="160" y="320" textAnchor="middle" fontSize="15" fontWeight="700" fill="#b6e06a" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        {kg.toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg
      </text>

      {/* The cat: grows from its paws, hops when the size changes */}
      <m.g animate={{ scale: grow }} transition={SPRING_SOFT} style={{ originX: "160px", originY: "279px", transformBox: "view-box" }}>
        <m.g key={talla} initial={{ y: -8 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 520, damping: 14 }} dangerouslySetInnerHTML={art} />
      </m.g>
    </svg>
  );
}
