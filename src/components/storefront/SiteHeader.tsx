"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn, useHydrated } from "@/components/ui";
import { Logo } from "@/components/brand/Logo";
import { useCart, cartCount } from "@/lib/cart";
import { CartIcon, CloseIcon, MenuIcon, UserIcon } from "@/components/brand/icons";
import { Collapse } from "@/components/motion";

/** What a shopper browses; account and cart sit apart on the right. */
const MAIN_NAV: [string, string][] = [
  ["/productos", "Productos"],
  ["/como-funciona", "Cómo funciona"],
  ["/galeria", "Galería"],
  ["/nosotros", "Nosotros"],
  ["/veterinarias", "Veterinarias"],
];

const HELP_NAV: [string, string][] = [
  ["/faq", "Preguntas frecuentes"],
  ["/contacto", "Contacto"],
];

const MENU_ID = "mobile-nav";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function CartBadge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    // key: a new element per count, so the pop replays on every change
    <span
      key={count}
      className={cn(
        "flex h-5 min-w-5 animate-pop-in items-center justify-center rounded-full bg-brand-orange px-1 text-[0.7rem] font-bold leading-none text-white",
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
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const cartLabel = `Carrito${count > 0 ? `, ${count} ${count === 1 ? "producto" : "productos"}` : ""}`;

  // Announce cart changes politely, but not the count restored on page load.
  const [seenCount, setSeenCount] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  if (mounted && seenCount !== count) {
    if (seenCount !== null) {
      setAnnouncement(
        count === 0
          ? "Tu carrito está vacío"
          : `Carrito: ${count} ${count === 1 ? "producto" : "productos"}`,
      );
    }
    setSeenCount(count);
  }

  // Esc closes the menu and hands focus back to the toggle.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenedAt(null);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Lift the header off the page once content scrolls under it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b bg-cream/90 backdrop-blur transition-[box-shadow,border-color]",
        scrolled || menuOpen ? "border-ink/10 shadow-card" : "border-ink/5",
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-2.5 sm:px-6">
        <Link href="/" aria-label="Fajicat, inicio" onClick={close} className="shrink-0">
          <Logo showTagline={false} className="h-12 sm:h-14" />
        </Link>

        {/* Desktop: browse links. Five links plus account and cart need ~1000px,
            so tablets keep the menu button. */}
        <nav className="hidden flex-1 items-center gap-1 whitespace-nowrap lg:flex" aria-label="Principal">
          {MAIN_NAV.map(([href, label]) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-10 items-center rounded-full px-3.5 text-[0.95rem] font-medium transition-colors",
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
            className="hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink lg:flex"
          >
            <UserIcon className="h-5 w-5" />
            <span className="hidden xl:inline">Cuenta</span>
          </Link>
          <Link
            href="/carrito"
            aria-label={cartLabel}
            aria-current={isActive(pathname, "/carrito") ? "page" : undefined}
            onClick={close}
            className="flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-ink/85 motion-safe:active:scale-[0.97]"
          >
            <CartIcon className="h-5 w-5" />
            <span className="hidden sm:inline">Carrito</span>
            <CartBadge count={count} />
          </Link>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpenedAt(menuOpen ? null : pathname)}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? MENU_ID : undefined}
            className={cn(
              "relative flex h-10 w-10 items-center justify-center rounded-full border text-ink/70 transition active:bg-ink/5 motion-safe:active:scale-95 lg:hidden",
              menuOpen ? "border-brand-orange/40 bg-white text-ink" : "border-ink/15",
            )}
          >
            {/* Both icons stay mounted and cross-fade with a quarter turn. */}
            <MenuIcon
              className={cn(
                "absolute h-5 w-5 transition duration-200 ease-soft",
                menuOpen ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100",
              )}
            />
            <CloseIcon
              className={cn(
                "absolute h-5 w-5 transition duration-200 ease-soft",
                menuOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0",
              )}
            />
          </button>
        </div>
      </div>

      {/* Phone / tablet menu */}
      <Collapse open={menuOpen} className="lg:hidden">
        <nav
          id={MENU_ID}
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-ink/10 bg-white pb-safe"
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
                    "flex min-h-12 items-center px-5 text-base font-medium transition-colors",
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
              aria-current={isActive(pathname, "/cuenta") ? "page" : undefined}
              className="flex min-h-12 items-center gap-3 px-5 text-base font-medium text-ink/85 transition-colors active:bg-cream"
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
                className="flex min-h-12 items-center px-5 text-base text-ink/60 transition-colors active:bg-cream"
              >
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </Collapse>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </header>
  );
}
