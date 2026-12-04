"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn, useHydrated } from "@/components/ui";
import { Logo } from "@/components/brand/Logo";
import { useCart, cartCount } from "@/lib/cart";
import { CartIcon, CloseIcon, MenuIcon, UserIcon } from "@/components/brand/icons";

/** What a shopper browses; account and cart sit apart on the right. */
const MAIN_NAV: [string, string][] = [
  ["/productos", "Productos"],
  ["/galeria", "Galería"],
  ["/nosotros", "Nosotros"],
  ["/veterinarias", "Veterinarias"],
];

const HELP_NAV: [string, string][] = [
  ["/faq", "Preguntas frecuentes"],
  ["/contacto", "Contacto"],
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function CartBadge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        "flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-orange px-1 text-[0.7rem] font-bold leading-none text-white",
        className,
      )}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const items = useCart((s) => s.items);
  const mounted = useHydrated();
  const count = mounted ? cartCount(items) : 0;
  // Remember which page the menu was opened on: navigating closes it.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const menuOpen = openedAt === pathname;
  const close = () => setOpenedAt(null);
  const cartLabel = `Carrito${count > 0 ? `, ${count} ${count === 1 ? "producto" : "productos"}` : ""}`;

  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-2.5 sm:px-6">
        <Link href="/" aria-label="Fajicat, inicio" onClick={close} className="shrink-0">
          <Logo showTagline={false} className="h-12 sm:h-14" />
        </Link>

        {/* Desktop: browse links */}
        <nav className="hidden flex-1 items-center gap-1 md:flex" aria-label="Principal">
          {MAIN_NAV.map(([href, label]) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-10 items-center rounded-full px-3.5 text-[0.95rem] font-medium transition",
                  active ? "text-ink" : "text-ink/65 hover:bg-ink/5 hover:text-ink",
                )}
              >
                {label}
                {active && (
                  <span className="absolute inset-x-3.5 -bottom-[18px] h-0.5 rounded-full bg-brand-orange" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: account + cart (cart always visible, every size) */}
        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/cuenta"
            aria-label="Mi cuenta"
            aria-current={isActive(pathname, "/cuenta") ? "page" : undefined}
            className="hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-ink/70 transition hover:bg-ink/5 hover:text-ink md:flex"
          >
            <UserIcon className="h-5 w-5" />
            <span className="hidden lg:inline">Cuenta</span>
          </Link>
          <Link
            href="/carrito"
            aria-label={cartLabel}
            onClick={close}
            className="flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-ink/85"
          >
            <CartIcon className="h-5 w-5" />
            <span className="hidden sm:inline">Carrito</span>
            <CartBadge count={count} />
          </Link>
          <button
            type="button"
            onClick={() => setOpenedAt(menuOpen ? null : pathname)}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink/70 transition active:bg-ink/5 md:hidden"
          >
            {menuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Phone / tablet menu */}
      {menuOpen && (
        <nav
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-ink/10 bg-white pb-safe md:hidden"
          aria-label="Menú"
        >
          <div className="py-1">
            {MAIN_NAV.map(([href, label]) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={close}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center px-5 text-base font-medium",
                    active
                      ? "bg-brand-orange/10 text-brand-orange-dark"
                      : "text-ink/85 active:bg-cream",
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </div>
          <div className="border-t border-ink/5 py-1">
            <Link
              href="/cuenta"
              onClick={close}
              className="flex min-h-12 items-center gap-3 px-5 text-base font-medium text-ink/85 active:bg-cream"
            >
              <UserIcon className="h-5 w-5 text-ink/45" />
              Mi cuenta
            </Link>
          </div>
          <div className="border-t border-ink/5 py-1">
            {HELP_NAV.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={close}
                className="flex min-h-12 items-center px-5 text-base text-ink/60 active:bg-cream"
              >
                {label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
