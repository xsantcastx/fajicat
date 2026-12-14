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
              "relative flex min-h-10 items-center rounded-lg px-3 py-2 font-medium transition-colors",
              // Orange marker on the left edge grows in when the section becomes active.
              "before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:origin-center before:rounded-full before:bg-brand-orange before:transition-transform before:duration-200",
              active
                ? "bg-brand-orange/10 text-brand-orange-dark before:scale-y-100"
                : "text-ink/80 before:scale-y-0 hover:bg-cream hover:text-ink active:bg-ink/5",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
