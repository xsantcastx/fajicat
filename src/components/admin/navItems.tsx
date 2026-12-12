import type { ReactNode } from "react";

export type NavItem = { href: string; label: string; icon: ReactNode };
export type NavSection = { label?: string; items: NavItem[] };

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

/**
 * Admin menu, shared by the desktop sidebar and the phone menu. Grouped by
 * the job: selling, what the shop shows, and who has access.
 */
export const NAV_SECTIONS: NavSection[] = [
  {
    items: [
      { href: "/admin", label: "Dashboard", icon: <Icon d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /> },
    ],
  },
  {
    label: "Ventas",
    items: [
      { href: "/admin/pedidos", label: "Pedidos", icon: <Icon d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10" /> },
      { href: "/admin/clientes", label: "Clientes", icon: <Icon d="M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM22 20v-1a4 4 0 0 0-3-3.87M16 5.13a3 3 0 0 1 0 5.74" /> },
      { href: "/admin/prospectos", label: "Prospectos", icon: <Icon d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.5z" /> },
      { href: "/admin/facturas/nueva", label: "Nueva factura", icon: <Icon d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M9 13h6M9 17h6" /> },
    ],
  },
  {
    label: "Tienda",
    items: [
      { href: "/admin/productos", label: "Productos", icon: <Icon d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01" /> },
      { href: "/admin/galeria", label: "Galería", icon: <Icon d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21" /> },
      { href: "/admin/marca", label: "Logo y marca", icon: <Icon d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" /> },
    ],
  },
  {
    label: "Ajustes",
    items: [
      { href: "/admin/usuarios", label: "Usuarios", icon: <Icon d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4" /> },
    ],
  },
];
