"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui";
import { NAV_SECTIONS } from "./navItems";

/** `/admin` only matches exactly; every other item also matches its sub-pages. */
export function isNavActive(pathname: string, href: string) {
  return href === "/admin"
    ? pathname === "/admin"
    : pathname === href || pathname.startsWith(`${href}/`);
}

/** Desktop sidebar: grouped links with the current section highlighted. */
export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="mt-8 flex flex-col gap-6 text-sm" aria-label="Administración">
      {NAV_SECTIONS.map((section, i) => (
        <div key={section.label ?? i}>
          {section.label && (
            <p className="mb-1 px-3 text-xs font-semibold text-ink/45">{section.label}</p>
          )}
          <ul className="flex flex-col gap-0.5">
            {section.items.map(({ href, label, icon }) => {
              const active = isNavActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 font-medium transition-colors",
                      active
                        ? "bg-brand-orange/10 text-brand-orange-dark"
                        : "text-ink/75 hover:bg-cream hover:text-ink active:bg-ink/5",
                    )}
                  >
                    <span className={active ? "text-brand-orange" : "text-ink/45"}>{icon}</span>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
