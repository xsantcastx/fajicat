"use client";

import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { FADE, SPRING_SOFT } from "./presets";

// Reduced motion: the height snaps, the content still fades.
const NO_SLIDE = { height: { duration: 0 }, opacity: FADE } as const;

/**
 * Opens and closes content by height. For small blocks (menus, answers,
 * inline notices): height runs layout every frame. Motion's own reduced-motion
 * setting only covers transforms, so the height is handled here.
 */
export function Collapse({
  open,
  className,
  children,
}: {
  open: boolean;
  className?: string;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {open && (
        <m.div
          key="content"
          className={className}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={reduce ? NO_SLIDE : SPRING_SOFT}
          style={{ overflow: "hidden" }}
        >
          {children}
        </m.div>
      )}
    </AnimatePresence>
  );
}
