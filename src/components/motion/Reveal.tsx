"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { REVEAL } from "./presets";

type Tag = "div" | "section" | "article" | "ul" | "ol" | "li" | "figure";

type RevealProps = {
  as?: Tag;
  /** Seconds to wait once in view. Keep under 0.3. */
  delay?: number;
  /** Rise distance in px. */
  y?: number;
  className?: string;
  children: ReactNode;
};

// Fires once, when the element is a little way into the screen. The huge top
// margin counts anything already scrolled past as seen, so content skipped by
// a jump (anchor link, restored scroll position) is never left invisible.
const VIEWPORT = { once: true, margin: "100000px 0px -10% 0px" } as const;

/**
 * Fades content up the first time it scrolls into view. For content below
 * the fold only: it stays hidden until JavaScript loads, so never wrap the
 * hero or anything visible on first paint (use `animate-fade-up` there).
 */
export function Reveal({ as = "div", delay = 0, y = 16, className, children }: RevealProps) {
  const Tag = m[as] as typeof m.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ ...REVEAL, delay }}
    >
      {children}
    </Tag>
  );
}

const GROUP = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07 } },
};

const ITEM = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: REVEAL },
};

/** Parent of `RevealItem`s: reveals its children one after another. */
export function RevealGroup({
  as = "div",
  className,
  children,
}: {
  as?: Tag;
  className?: string;
  children: ReactNode;
}) {
  const Tag = m[as] as typeof m.div;
  return (
    <Tag
      className={className}
      variants={GROUP}
      initial="hidden"
      whileInView="shown"
      viewport={VIEWPORT}
    >
      {children}
    </Tag>
  );
}

/** Direct child of `RevealGroup`. */
export function RevealItem({
  as = "div",
  className,
  children,
}: {
  as?: Tag;
  className?: string;
  children: ReactNode;
}) {
  const Tag = m[as] as typeof m.div;
  return (
    <Tag className={className} variants={ITEM}>
      {children}
    </Tag>
  );
}
