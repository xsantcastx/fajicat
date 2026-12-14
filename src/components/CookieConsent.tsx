"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Button } from "@/components/ui";
import { FADE, SPRING_SOFT } from "@/components/motion";

const KEY = "fajicat-cookies";
const subscribe = () => () => {};
/** "1" accepted, "0" rejected. Either answer puts the banner away for good. */
function readAnswered() {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return true; // storage blocked (private mode): don't nag
  }
}

// Google Analytics consent mode: with these denied it sets and reads no cookies.
// components/Analytics applies the same on later visits; MetaPixel only loads on "1".
const DENIED = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
} as const;

export function CookieConsent() {
  // Server + hydration: treat as accepted (render nothing), then read storage.
  const stored = useSyncExternalStore(subscribe, readAnswered, () => true);
  const [dismissed, setDismissed] = useState(false);
  const visible = !stored && !dismissed;

  function answer(value: "1" | "0") {
    try {
      localStorage.setItem(KEY, value);
    } catch {}
    if (value === "0") {
      (window as { gtag?: (...args: unknown[]) => void }).gtag?.("consent", "update", DENIED);
    }
    setDismissed(true);
  }

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          key="cookie-banner"
          role="region"
          aria-label="Aviso de cookies"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0, transition: SPRING_SOFT }}
          exit={{ opacity: 0, y: 16, transition: FADE }}
          // bottom: clear of the iPhone home indicator, where taps become swipes.
          className="cookie-banner fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-3 shadow-float sm:inset-x-auto sm:left-4 sm:bottom-4 sm:max-w-sm sm:p-4 print:hidden"
        >
          <p className="text-sm text-ink/70">
            Usamos cookies para mejorar tu experiencia.{" "}
            <Link
              href="/legal/privacidad"
              className="font-semibold text-brand-orange-dark underline-offset-2 hover:underline"
            >
              Privacidad
            </Link>
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => answer("0")} className="flex-1">
              Rechazar
            </Button>
            <Button size="sm" onClick={() => answer("1")} className="flex-1">
              Aceptar
            </Button>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
