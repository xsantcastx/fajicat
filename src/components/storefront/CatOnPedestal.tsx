"use client";

import { useId } from "react";
import * as m from "motion/react-m";
import { FADE, SPRING_SOFT } from "@/components/motion";

/** Faja colour per size, so the cat visibly "changes suit" as the size changes. */
const SUIT: Record<string, [fill: string, trim: string]> = {
  XS: ["#f6b26b", "#e0913f"],
  S: ["#ee7f1a", "#c9650c"],
  M: ["#8dbf3c", "#6f9c2a"],
  L: ["#3fb6b0", "#2b8f8a"],
  XL: ["#9b7bd4", "#7d5fb8"],
};

const FUR = "#a8907f";
const FUR_DARK = "#94796b";
const FUR_LIGHT = "#b29a89";
const STRIPE = "#7a6558";
const CREAM = "#fbf7f2";

/**
 * A tabby cat sitting on a pedestal, wearing a Fajicat faja. Drawn from real
 * proportions (broad cheeks, rounded ear tips, almond eyes with slit pupils,
 * chest bib, haunches, tail wrapped round the paws). It idles like a cat:
 * breathes, blinks, swishes its tail, twitches an ear and tilts its head.
 * It grows with `kg`, hops when the weight changes, and its faja takes the
 * colour of `talla`. Idle motion is off under prefers-reduced-motion.
 */
export function CatOnPedestal({ kg, talla, label }: { kg: number; talla: string; label: string }) {
  const id = useId().replace(/:/g, "");
  const [suit, trim] = SUIT[talla] ?? SUIT.M;
  const grow = 0.84 + Math.min(1, Math.max(0, (kg - 0.5) / 7.5)) * 0.26;
  const c = (n: string) => `${id}-${n}`;

  return (
    <svg viewBox="-10 18 320 340" className="w-full" role="img" aria-label={label}>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .${c("breath")} { animation: ${c("breath")} 3.6s ease-in-out infinite; transform-box: view-box; transform-origin: 150px 298px; }
          .${c("head")} { animation: ${c("head")} 7s ease-in-out infinite; transform-box: view-box; transform-origin: 150px 168px; }
          .${c("eyes")} { animation: ${c("blink")} 4.8s infinite; transform-box: fill-box; transform-origin: center; }
          .${c("ear")} { animation: ${c("ear")} 6.2s ease-in-out infinite; transform-box: fill-box; transform-origin: 20% 100%; }
          .${c("tail")} { animation: ${c("tail")} 3.2s ease-in-out infinite; transform-box: view-box; transform-origin: 206px 282px; }
          .${c("tip")} { animation: ${c("tip")} 2.6s ease-in-out infinite; transform-box: view-box; transform-origin: 200px 276px; }
        }
        @keyframes ${c("breath")} { 0%,100% { transform: scale(1,1) } 50% { transform: scale(1.012,1.022) } }
        @keyframes ${c("head")} { 0%,100% { transform: rotate(0) } 25% { transform: rotate(-4deg) } 55% { transform: rotate(0) } 75% { transform: rotate(3deg) translateY(1px) } }
        @keyframes ${c("blink")} { 0%,92%,100% { transform: scaleY(1) } 95% { transform: scaleY(0.08) } }
        @keyframes ${c("ear")} { 0%,70%,80%,100% { transform: rotate(0) } 73% { transform: rotate(12deg) } 76% { transform: rotate(-4deg) } }
        @keyframes ${c("tail")} { 0%,100% { transform: rotate(0) } 50% { transform: rotate(-9deg) } }
        @keyframes ${c("tip")} { 0%,100% { transform: rotate(0) } 50% { transform: rotate(-3deg) } }
      `}</style>
      <defs>
        <clipPath id={c("body")}>
          <path d="M126 146 C112 156 108 176 110 198 C111 212 104 226 94 242 C80 262 78 284 92 298 L208 298 C222 284 220 262 206 242 C196 226 189 212 190 198 C192 176 188 156 174 146 Z" />
        </clipPath>
        <radialGradient id={c("shade")} cx="0.5" cy="0.3" r="0.8">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#3a2a20" stopOpacity="0.25" />
        </radialGradient>
        <linearGradient id={c("plinth")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ece4d7" />
          <stop offset="1" stopColor="#ddd1bf" />
        </linearGradient>
      </defs>

      {/* Pedestal */}
      <ellipse cx="150" cy="352" rx="118" ry="8" fill="#333b3b" opacity="0.12" />
      <path d="M54 298 v38 c0 9 43 15 96 15 s96 -6 96 -15 v-38z" fill={`url(#${c("plinth")})`} />
      <ellipse cx="150" cy="298" rx="96" ry="15" fill="#f6f1e8" stroke="#d6c8b4" strokeWidth="1.5" />
      <rect x="112" y="314" width="76" height="26" rx="7" fill="#1f2525" />
      <text x="150" y="332" textAnchor="middle" fontSize="15" fontWeight="700" fill="#b6e06a" fontFamily="ui-monospace, SFMono-Regular, monospace">
        {kg.toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg
      </text>

      {/* The cat: grows from its paws, hops when the size changes */}
      <m.g animate={{ scale: grow }} transition={SPRING_SOFT} style={{ originX: "150px", originY: "298px", transformBox: "view-box" }}>
        <m.g key={talla} initial={{ y: -7 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 520, damping: 14 }}>
          {/* Tail behind the body */}
          <g className={c("tail")}>
            <path d="M206 288 C258 288 276 246 252 218 C244 210 234 216 240 224 C256 246 246 272 204 276 Z" fill="#8a7264" />
            <path d="M252 218 C246 212 238 213 238 219 C240 223 244 222 246 226 Z" fill="#6f5a4e" />
          </g>

          <g className={c("breath")}>
            <path d="M126 146 C112 156 108 176 110 198 C111 212 104 226 94 242 C80 262 78 284 92 298 L208 298 C222 284 220 262 206 242 C196 226 189 212 190 198 C192 176 188 156 174 146 Z" fill={FUR} />
            <path d="M86 294 C80 264 92 238 116 228 C108 248 108 272 116 294 Z" fill={FUR_DARK} />
            <path d="M214 294 C220 264 208 238 184 228 C192 248 192 272 184 294 Z" fill={FUR_DARK} />
            <g stroke={STRIPE} strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.6">
              <path d="M92 256 q7 3 13 -1" /><path d="M89 271 q8 3 15 -1" /><path d="M208 256 q-7 3 -13 -1" /><path d="M211 271 q-8 3 -15 -1" />
            </g>
            {/* Faja wrapped round the torso */}
            <g clipPath={`url(#${c("body")})`}>
              <m.path d="M60 172 Q150 196 240 172 V244 Q150 268 60 244 Z" animate={{ fill: suit }} transition={FADE} />
              <g fill="#fff" opacity="0.55">
                <circle cx="118" cy="204" r="3" /><circle cx="138" cy="216" r="3" /><circle cx="150" cy="200" r="3" />
                <circle cx="162" cy="216" r="3" /><circle cx="182" cy="204" r="3" /><circle cx="108" cy="232" r="3" /><circle cx="192" cy="232" r="3" />
              </g>
              <m.path d="M60 174 Q150 198 240 174 M60 242 Q150 266 240 242" fill="none" strokeWidth="5" animate={{ stroke: trim }} transition={FADE} />
              <rect x="60" y="150" width="180" height="150" fill={`url(#${c("shade")})`} />
            </g>
            {/* Front legs out of the faja's leg holes */}
            <path d="M127 238 C123 258 122 278 124 296 L142 296 C143 278 144 258 144 240 Z" fill={FUR_LIGHT} />
            <path d="M156 240 C156 258 157 278 158 296 L176 296 C178 278 178 258 173 240 Z" fill={FUR_LIGHT} />
            <path d="M127 240 C123 258 122 278 124 296 M173 240 C178 258 178 278 176 296" fill="none" stroke={FUR_DARK} strokeWidth="1.4" />
            <m.path d="M123 246 q11 -9 23 -1 M154 245 q11 -8 23 1" fill="none" strokeWidth="5" strokeLinecap="round" animate={{ stroke: trim }} transition={FADE} />
            {/* Fluffy chest bib */}
            <path d="M122 156 C126 170 132 176 138 174 L142 183 L150 176 L158 183 L162 174 C168 176 174 170 178 156 C166 168 134 168 122 156 Z" fill={CREAM} />
          </g>

          {/* Tail tip curled round the front, then the paws on top */}
          <g className={c("tip")}>
            <path d="M204 278 C184 292 150 302 104 300 C94 299 94 291 104 291 C146 292 176 286 198 272 Z" fill="#9c8476" />
            <path d="M104 300 C94 299 94 291 104 291 C110 292 112 296 110 300 Z" fill="#6f5a4e" />
          </g>
          <path d="M120 298 c0 -10 26 -10 26 0z M154 298 c0 -10 26 -10 26 0z" fill={CREAM} />
          <path d="M128 291 v6 M138 291 v6 M162 291 v6 M172 291 v6" stroke="#d6cabe" strokeWidth="1.2" />

          {/* Head */}
          <g className={c("head")}>
            <g transform="translate(150 112) scale(0.86) translate(-150 -104)">
              <path d="M98 88 C92 66 94 44 102 30 C110 28 132 52 140 64 Z" fill="#9c8476" />
              <path d="M105 80 C103 64 104 50 108 41 C115 46 126 58 130 66 Z" fill="#f2b7a6" />
              <g className={c("ear")}>
                <path d="M202 88 C208 66 206 44 198 30 C190 28 168 52 160 64 Z" fill="#9c8476" />
                <path d="M195 80 C197 64 196 50 192 41 C185 46 174 58 170 66 Z" fill="#f2b7a6" />
              </g>
              <path d="M150 56 C112 56 88 80 86 110 C84 128 90 142 102 152 C116 164 132 168 150 168 C168 168 184 164 198 152 C210 142 216 128 214 110 C212 80 188 56 150 56 Z" fill={FUR} />
              <path d="M86 116 C80 130 86 146 100 154 L104 148 C94 140 90 128 92 118 Z" fill={FUR_DARK} />
              <path d="M214 116 C220 130 214 146 200 154 L196 148 C206 140 210 128 208 118 Z" fill={FUR_DARK} />
              <path d="M150 60 v16 M139 62 l2 13 M161 62 l-2 13" stroke={STRIPE} strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M100 100 q6 -3 10 2 M200 100 q-6 -3 -10 2" stroke={STRIPE} strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M150 114 C132 114 118 126 120 140 C122 154 140 162 150 156 C160 162 178 154 180 140 C182 126 168 114 150 114 Z" fill={CREAM} />
              <g className={c("eyes")}>
                <path d="M108 108 C114 96 134 94 140 106 C134 120 114 120 108 108 Z" fill="#c9d65a" />
                <path d="M160 106 C166 94 186 96 192 108 C186 120 166 120 160 106 Z" fill="#c9d65a" />
                <ellipse cx="124.5" cy="107.5" rx="3.2" ry="9.5" fill="#1f2525" />
                <ellipse cx="175.5" cy="107.5" rx="3.2" ry="9.5" fill="#1f2525" />
                <circle cx="128.5" cy="103" r="2.3" fill="#fff" />
                <circle cx="179.5" cy="103" r="2.3" fill="#fff" />
                <path d="M108 108 C114 96 134 94 140 106 M160 106 C166 94 186 96 192 108" fill="none" stroke="#3a302b" strokeWidth="2.4" strokeLinecap="round" />
              </g>
              <path d="M143 126 h14 c0 4 -4 8 -7 9 c-3 -1 -7 -5 -7 -9z" fill="#e58c86" />
              <path d="M150 135 v6 M150 141 c-3 5 -9 6 -12 2 M150 141 c3 5 9 6 12 2" fill="none" stroke="#5b4a42" strokeWidth="1.8" strokeLinecap="round" />
              <g stroke="#fff" strokeWidth="1.4" strokeLinecap="round" fill="none">
                <path d="M124 136 C108 132 92 132 74 136" /><path d="M124 141 C108 141 92 144 78 150" />
                <path d="M176 136 C192 132 208 132 226 136" /><path d="M176 141 C192 141 208 144 222 150" />
              </g>
            </g>
          </g>
        </m.g>
      </m.g>
    </svg>
  );
}
