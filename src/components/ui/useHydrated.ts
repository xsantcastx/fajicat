"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * false during SSR and the hydration pass, true afterwards. Use it to gate
 * values that only exist in the browser (localStorage cart, etc.) without a
 * setState-in-effect re-render.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
