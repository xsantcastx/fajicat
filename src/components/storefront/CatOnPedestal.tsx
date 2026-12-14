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
 * A tabby-and-white cat sitting on a pedestal in the Fajicat faja, drawn in a
 * flat shape-layer style (no outlines, few colours) after the owner's
 * reference photo. The art and its idle animation (whole-body breathing and
 * weight shift, tail follow-through, head tilt, blink, ear flicks; off under
 * prefers-reduced-motion) live in `catArt.ts`. This component adds the
 * pedestal with the kilos, grows the cat with `kg`, hops it when the size
 * changes, and colours the faja by `talla`.
 */
export function CatOnPedestal({ kg, talla, label }: { kg: number; talla: string; label: string }) {
  const id = "cat" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [suit, trim] = SUIT[talla] ?? SUIT.XL;
  const grow = 0.9 + Math.min(1, Math.max(0, (kg - 0.5) / 7.5)) * 0.16;
  const art = useMemo(() => ({ __html: CAT_ART.replaceAll("__ID__", id) }), [id]);

  return (
    <svg viewBox="0 0 320 340" className="w-full" role="img" aria-label={label}>
      <style>{`
        svg .${id}-suit { fill: ${suit}; transition: fill .35s ease; }
        svg .${id}-trim { stroke: ${trim}; transition: stroke .35s ease; }
        svg .${id}-trimfill { fill: ${trim}; transition: fill .35s ease; }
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
