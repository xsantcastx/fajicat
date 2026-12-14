import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { logout } from "@/app/auth/actions";
import { Logo } from "@/components/brand/Logo";
import { MobileNav } from "@/components/admin/MobileNav";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

// Each admin page sets its own short title; this adds the suffix.
export const metadata: Metadata = {
  title: { default: "Admin | Fajicat", template: "%s | Admin Fajicat" },
  robots: { index: false, follow: false },
};

const NAV: [string, string][] = [
  ["/admin", "Dashboard"],
  ["/admin/productos", "Productos"],
  ["/admin/clientes", "Clientes"],
  ["/admin/prospectos", "Prospectos"],
  ["/admin/pedidos", "Pedidos"],
  ["/admin/galeria", "Galería"],
  ["/admin/facturas/nueva", "Nueva factura"],
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) redirect("/");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") redirect("/");

  return (
    <div className="flex min-h-screen flex-col bg-cream md:flex-row">
      <MobileNav items={NAV} />
      <aside className="hidden w-56 flex-col border-r border-ink/10 bg-white p-5 md:flex print:hidden">
        <Link href="/admin">
          <Logo showTagline={false} />
        </Link>
        <AdminNav items={NAV} />
        <div className="mt-auto flex flex-col gap-2 pt-6 text-sm">
          <Link
            href="/"
            className="flex min-h-10 items-center rounded-lg px-3 text-ink/60 transition-colors hover:bg-cream hover:text-ink active:bg-ink/5"
          >
            ← Ver tienda
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="flex min-h-10 w-full items-center rounded-lg px-3 text-ink/60 transition-colors hover:bg-cream hover:text-ink active:bg-ink/5"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-10 print:p-0">{children}</main>
    </div>
  );
}
