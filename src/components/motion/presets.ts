import type { Transition } from "motion/react";

/** Matches --ease-soft in globals.css. */
export const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

/** Small things the user toggles or taps: badges, chips, menus. */
export const SPRING_SNAPPY: Transition = { type: "spring", visualDuration: 0.25, bounce: 0.2 };

/** Larger surfaces: sheets, drawers, panels. No overshoot. */
export const SPRING_SOFT: Transition = { type: "spring", visualDuration: 0.35, bounce: 0 };

/** Content fading in or out. */
export const FADE: Transition = { duration: 0.2, ease: EASE_SOFT };

/** Scroll reveals. */
export const REVEAL: Transition = { duration: 0.5, ease: EASE_SOFT };
