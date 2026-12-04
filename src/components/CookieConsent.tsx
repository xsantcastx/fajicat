"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";

const KEY = "fajicat-cookies";
const subscribe = () => () => {};
function readAccepted() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return true; // storage blocked (private mode): don't nag
  }
}

export function CookieConsent() {
  // Server + hydration: treat as accepted (render nothing), then read storage.
  const stored = useSyncExternalStore(subscribe, readAccepted, () => true);
  const [dismissed, setDismissed] = useState(false);
  if (stored || dismissed) return null;

  function accept() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setDismissed(true);
  }

  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      className="cookie-banner fixed inset-x-3 bottom-3 z-50 flex items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3 shadow-float sm:inset-x-auto sm:left-4 sm:bottom-4 sm:max-w-sm sm:flex-col sm:items-stretch sm:p-4 print:hidden"
    >
      <p className="min-w-0 flex-1 text-sm text-ink/70">
        Usamos cookies para mejorar tu experiencia.{" "}
        <Link href="/legal/privacidad" className="font-semibold text-brand-orange underline-offset-2 hover:underline">
          Privacidad
        </Link>
      </p>
      <button
        type="button"
        onClick={accept}
        className="h-10 shrink-0 rounded-full bg-brand-orange px-5 text-sm font-semibold text-white transition hover:bg-brand-orange-dark"
      >
        Aceptar
      </button>
    </div>
  );
}
