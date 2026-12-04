"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { logout } from "@/app/auth/actions";
import { cn } from "@/components/ui";
import { isNavActive } from "./AdminNav";
import { NAV_SECTIONS } from "./navItems";

const ROW = "flex min-h-12 w-full items-center border-b border-ink/5 px-4 text-base";
const ITEM = "flex min-h-12 w-full items-center gap-3 px-4 text-base font-medium";

export function MobileNav() {
  const pathname = usePathname();
  // Remember which page the menu was opened on: navigating elsewhere closes it
  // without an effect.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === pathname;
  const close = () => setOpenedAt(null);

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
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-ink/15 text-ink/70 transition active:bg-ink/5"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>
      {open && (
        <nav
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-ink/10 bg-white pb-safe"
          aria-label="Administración"
        >
          {NAV_SECTIONS.map((section, i) => (
            <div key={section.label ?? i} className="border-b border-ink/5 py-1">
              {section.label && (
                <p className="px-4 pb-1 pt-3 text-xs font-semibold text-ink/45">{section.label}</p>
              )}
              {section.items.map(({ href, label, icon }) => {
                const active = isNavActive(pathname, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      ITEM,
                      active
                        ? "bg-brand-orange/10 text-brand-orange-dark"
                        : "text-ink/80 active:bg-cream",
                    )}
                  >
                    <span className={active ? "text-brand-orange" : "text-ink/45"}>{icon}</span>
                    {label}
                  </Link>
                );
              })}
            </div>
          ))}
          <Link href="/" onClick={close} className={cn(ROW, "text-ink/60 active:bg-cream")}>
            ← Ver tienda
          </Link>
          <form action={logout}>
            <button type="submit" className={cn(ROW, "text-left text-ink/60 active:bg-cream")}>
              Cerrar sesión
            </button>
          </form>
        </nav>
      )}
    </header>
  );
}
