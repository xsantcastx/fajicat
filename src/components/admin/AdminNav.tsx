"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui";

/** `/admin` only matches exactly; every other item also matches its sub-pages. */
export function isNavActive(pathname: string, href: string) {
  return href === "/admin"
    ? pathname === "/admin"
    : pathname === href || pathname.startsWith(`${href}/`);
}

/** Desktop sidebar links with the current section highlighted. */
export function AdminNav({ items }: { items: [string, string][] }) {
  const pathname = usePathname();

  return (
    <nav className="mt-8 flex flex-col gap-1 text-sm" aria-label="Administración">
      {items.map(([href, label]) => {
        const active = isNavActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-10 items-center rounded-lg px-3 py-2 font-medium transition",
              active
                ? "bg-brand-orange/10 text-brand-orange-dark"
                : "text-ink/80 hover:bg-cream",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
