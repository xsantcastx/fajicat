"use client";

import { cn, useHydrated } from "@/components/ui";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { useCart, cartCount } from "@/lib/cart";
import { CartIcon, CloseIcon, MenuIcon } from "@/components/brand/icons";
import { Collapse } from "@/components/motion";

const DESKTOP_NAV: [string, string][] = [
  ["/productos", "Productos"],
  ["/como-funciona", "Cómo funciona"],
  ["/galeria", "Galería"],
  ["/nosotros", "Nosotros"],
  ["/cuenta", "Cuenta"],
];

const MOBILE_NAV: [string, string][] = [
  ["/productos", "Productos"],
  ["/como-funciona", "Cómo funciona"],
  ["/galeria", "Galería"],
  ["/nosotros", "Nosotros"],
  ["/veterinarias", "Para veterinarias"],
  ["/cuenta", "Cuenta"],
  ["/faq", "Preguntas frecuentes"],
  ["/contacto", "Contacto"],
];

const MENU_ID = "mobile-nav";

const isActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

// Underline grows from the left on hover; stays drawn on the current page.
const DESKTOP_LINK = cn(
  "relative py-2 text-ink/80 transition-colors hover:text-brand-orange",
  "after:absolute after:inset-x-0 after:bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-brand-orange after:transition-transform after:duration-200 after:ease-soft",
  "hover:after:scale-x-100 aria-[current=page]:text-ink aria-[current=page]:after:scale-x-100",
);

function CountBadge({ count, className }: { count: number; className: string }) {
  if (count <= 0) return null;
  return (
    // key: a new element per count, so the pop replays on every change
    <span
      key={count}
      aria-hidden="true"
      className={cn(
        "absolute min-w-5 animate-pop-in rounded-full bg-brand-orange px-1.5 text-center text-[0.65rem] font-bold leading-5 text-white",
        className,
      )}
    >
      {count}
    </span>
  );
}

export function SiteHeader() {
  const items = useCart((s) => s.items);
  const mounted = useHydrated();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const count = mounted ? cartCount(items) : 0;

  // Close the phone menu whenever the route changes (adjust state during render).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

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
      setMenuOpen(false);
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

  const cartLabel = `Carrito${count > 0 ? ` (${count})` : ""}`;

  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b bg-cream/90 backdrop-blur transition-[box-shadow,border-color]",
        scrolled || menuOpen ? "border-ink/10 shadow-card" : "border-ink/5",
      )}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
        <Link href="/" aria-label="Inicio" onClick={() => setMenuOpen(false)}>
          <Logo />
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Principal" className="hidden items-center gap-4 whitespace-nowrap text-sm font-medium sm:flex md:gap-6">
          {DESKTOP_NAV.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(pathname, href) ? "page" : undefined}
              className={DESKTOP_LINK}
            >
              {label}
            </Link>
          ))}
          <Link
            href="/carrito"
            aria-label={cartLabel}
            aria-current={isActive(pathname, "/carrito") ? "page" : undefined}
            className={DESKTOP_LINK}
          >
            Carrito
            <CountBadge count={count} className="-right-5 -top-1.5" />
          </Link>
        </nav>

        {/* Mobile: cart shortcut + hamburger */}
        <div className="flex items-center gap-2 sm:hidden">
          <Link
            href="/carrito"
            aria-label={cartLabel}
            aria-current={isActive(pathname, "/carrito") ? "page" : undefined}
            className="relative flex h-11 items-center gap-1.5 rounded-full border border-ink/15 bg-white/60 px-3.5 text-sm font-medium text-ink/80 transition active:bg-cream motion-safe:active:scale-[0.97] aria-[current=page]:border-brand-orange/40 aria-[current=page]:text-ink"
            onClick={() => setMenuOpen(false)}
          >
            <CartIcon className="h-5 w-5" />
            Carrito
            <CountBadge count={count} className="-right-1.5 -top-1.5" />
          </Link>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? MENU_ID : undefined}
            className={cn(
              "relative flex h-11 w-11 items-center justify-center rounded-full border text-ink/70 transition active:bg-cream motion-safe:active:scale-95",
              menuOpen ? "border-brand-orange/40 bg-white text-ink" : "border-ink/15 bg-white/60",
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

      {/* Mobile dropdown menu */}
      <Collapse open={menuOpen} className="sm:hidden">
        <nav id={MENU_ID} aria-label="Menú" className="border-t border-ink/10 bg-white">
          {MOBILE_NAV.map(([href, label], i) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                style={{ animationDelay: `${i * 25}ms` }}
                className={cn(
                  "flex min-h-12 animate-fade-in items-center gap-3 border-b border-ink/5 px-5 text-base font-medium transition-colors active:bg-cream",
                  active ? "text-brand-orange-dark" : "text-ink/80 hover:bg-cream",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-5 w-1 rounded-full transition-colors",
                    active ? "bg-brand-orange" : "bg-transparent",
                  )}
                />
                {label}
              </Link>
            );
          })}
        </nav>
      </Collapse>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </header>
  );
}
