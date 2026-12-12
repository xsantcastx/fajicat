"use client";

import * as m from "motion/react-m";
import { CheckIcon, CloseIcon } from "@/components/brand/icons";
import { SPRING_SNAPPY } from "@/components/motion";

// Follows the "hidden" / "shown" labels of the RevealItem row it sits in,
// so each mark pops in just after its row has risen into place.
const MARK = {
  hidden: { opacity: 0, scale: 0.6 },
  shown: { opacity: 1, scale: 1, transition: { ...SPRING_SNAPPY, delay: 0.12 } },
};

/** Yes/no mark for the faja-vs-cono comparison rows on the home page. */
export function CompareMark({
  ok,
  label,
  highlight = false,
}: {
  ok: boolean;
  /** Column name read by screen readers, e.g. "Fajicat". */
  label: string;
  highlight?: boolean;
}) {
  return ok ? (
    <m.span
      variants={MARK}
      className={`flex h-7 w-7 items-center justify-center rounded-full ${
        highlight ? "bg-brand-orange text-white shadow-md shadow-brand-orange/30" : "bg-white/15 text-white"
      }`}
    >
      <CheckIcon className="h-4 w-4" />
      <span className="sr-only">{label}: sí</span>
    </m.span>
  ) : (
    <m.span
      variants={MARK}
      className="flex h-7 w-7 items-center justify-center rounded-full text-white/35"
    >
      <CloseIcon className="h-4 w-4" />
      <span className="sr-only">{label}: no</span>
    </m.span>
  );
}
