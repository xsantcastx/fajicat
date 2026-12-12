"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { SPRING_SNAPPY } from "./presets";

const loadFeatures = () => import("./features").then((mod) => mod.default);

/**
 * Site-wide Motion setup: features load after hydration, people who ask for
 * reduced motion keep fades but lose movement. Inside it use `m` from
 * "motion/react-m", never `motion` (strict mode throws).
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user" transition={SPRING_SNAPPY}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
