"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Logo } from "@/components/brand/Logo";
import { logout } from "@/app/auth/actions";
import { cn } from "@/components/ui";
import { Collapse } from "@/components/motion";
import { isNavActive } from "./AdminNav";

const ROW =
  "flex min-h-12 w-full items-center border-b border-ink/5 px-4 text-base transition-colors";

const ICON_SWAP = {
  initial: { opacity: 0, rotate: -60, scale: 0.7 },
  animate: { opacity: 1, rotate: 0, scale: 1 },
  exit: { opacity: 0, rotate: 60, scale: 0.7 },
  transition: { duration: 0.14 },
} as const;

export function MobileNav({ items }: { items: [string, string][] }) {
  const pathname = usePathname();
  // Remember which page the menu was opened on: navigating elsewhere closes it
  // without an effect.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === pathname;
  const close = () => setOpenedAt(null);

  // Esc closes the menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenedAt(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-white md:hidden print:hidden">
      <div className="flex items-center justify-between px-4 py-2">
        <Link
          href="/admin"
          onClick={close}
          aria-label="Admin Fajicat"
          className="flex min-h-11 items-center"
        >
          <Logo />
        </Link>
        <button
          type="button"
          onClick={() => setOpenedAt(open ? null : pathname)}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          aria-controls={open ? "admin-mobile-menu" : undefined}
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-xl border transition-colors motion-safe:active:scale-95",
            open
              ? "border-brand-orange/40 bg-brand-orange/10 text-brand-orange-dark"
              : "border-ink/15 text-ink/70 active:bg-ink/5",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <m.svg
              key={open ? "close" : "open"}
              {...ICON_SWAP}
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </m.svg>
          </AnimatePresence>
        </button>
      </div>
      <Collapse open={open}>
        <nav
          id="admin-mobile-menu"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-ink/10 bg-white pb-safe"
          aria-label="Administración"
        >
          {items.map(([href, label]) => {
            const active = isNavActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                onClick={close}
                aria-current={active ? "page" : undefined}
                className={cn(
                  ROW,
                  "gap-3 font-medium",
                  active
                    ? "bg-brand-orange/10 text-brand-orange-dark"
                    : "text-ink/80 active:bg-cream",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-2 w-2 shrink-0 rounded-full transition-colors",
                    active ? "bg-brand-orange" : "bg-transparent",
                  )}
                />
                {label}
              </Link>
            );
          })}
          <Link href="/" onClick={close} className={cn(ROW, "text-ink/60 active:bg-cream")}>
            ← Ver tienda
          </Link>
          <form action={logout}>
            <button type="submit" className={cn(ROW, "text-left text-ink/60 active:bg-cream")}>
              Cerrar sesión
            </button>
          </form>
        </nav>
      </Collapse>
    </header>
  );
}
