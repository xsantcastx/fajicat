"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import type { ReactNode } from "react";
import { SPRING_SNAPPY } from "./presets";

/**
 * Site-wide Motion setup: features ship with the page (if they loaded later and
 * failed, menus would stay closed), and people who ask for reduced motion keep
 * fades but lose movement. Inside it use `m` from
 * "motion/react-m", never `motion` (strict mode throws).
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user" transition={SPRING_SNAPPY}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
