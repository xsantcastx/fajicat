import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { listAuthUsers } from "@/lib/users";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Alert, Badge, Card, Field, Input, PageHeader } from "@/components/ui";
import { grantAdminByEmail, setUserRole } from "./actions";

export const metadata: Metadata = { title: "Usuarios | Admin Fajicat" };
export const dynamic = "force-dynamic";

const OK: Record<string, string> = {
  dado: "Listo: ahora tiene acceso de admin..",
  quitado: "Acceso de admin quitado.",
};

type Row = { id: string; email: string; name: string | null; role: string; since: string };

function RoleForm({ row, me }: { row: Row; me: string }) {
  if (row.id === me) return <Badge tone="info" className="self-start sm:self-auto">Tú</Badge>;
  const makeAdmin = row.role !== "admin";
  return (
    <form action={setUserRole} className="w-full sm:w-auto">
      <input type="hidden" name="id" value={row.id} />
      <input type="hidden" name="role" value={makeAdmin ? "admin" : "customer"} />
      <SubmitButton
        size="sm"
        variant={makeAdmin ? "secondary" : "ghost"}
        pendingText="Guardando…"
        className="w-full sm:w-auto"
      >
        {makeAdmin ? "Hacer admin" : "Quitar admin"}
      </SubmitButton>
    </form>
  );
}

function UserList({ rows, me, empty }: { rows: Row[]; me: string; empty: string }) {
  if (!rows.length) return <p className="px-4 py-6 text-sm text-ink/55">{empty}</p>;
  return (
    <ul className="divide-y divide-ink/5">
      {rows.map((r) => (
        <li
          key={r.id}
          className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <p className="truncate font-medium text-ink">{r.name || r.email}</p>
            <p className="truncate text-sm text-ink/55">
              {r.name ? `${r.email} · ` : ""}desde {r.since}
            </p>
          </div>
          <RoleForm row={r} me={me} />
        </li>
      ))}
    </ul>
  );
}

export default async function UsuariosPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const me = user?.id ?? "";

  const [users, { data: profiles }] = await Promise.all([
    listAuthUsers(),
    createAdminClient().from("profiles").select("id, full_name, role"),
  ]);
  const byId = new Map((profiles ?? []).map((p) => [p.id as string, p]));
  const fmt = new Intl.DateTimeFormat("es-CO", { month: "short", year: "numeric" });

  const rows: Row[] = users
    .map((u) => {
      const p = byId.get(u.id);
      return {
        id: u.id,
        email: u.email ?? "(sin correo)",
        name: (p?.full_name as string | null) ?? null,
        role: (p?.role as string) ?? "customer",
        since: fmt.format(new Date(u.created_at)),
      };
    })
    .sort((a, b) => a.email.localeCompare(b.email));

  const q = (sp.q ?? "").trim().toLowerCase();
  const admins = rows.filter((r) => r.role === "admin");
  const customers = rows
    .filter((r) => r.role !== "admin")
    .filter((r) => !q || r.email.toLowerCase().includes(q) || r.name?.toLowerCase().includes(q));

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Usuarios"
        description="Quién puede entrar al panel de administración."
      />

      {sp.ok && OK[sp.ok] && <Alert tone="success" className="mb-4">{OK[sp.ok]}</Alert>}
      {sp.error && <Alert tone="error" className="mb-4">{sp.error}</Alert>}

      <Card>
        <h2 className="font-semibold text-ink">Dar acceso de admin</h2>
        <p className="mt-1 text-sm text-ink/60">
          La persona primero debe crear su cuenta en la tienda (
          <Link href="/auth/registro" className="text-brand-orange-dark underline">
            Crear cuenta
          </Link>
          ). Después escribe aquí su correo. Un admin puede ver pedidos, clientes, facturas y
          cambiar productos y precios.
        </p>
        <form action={grantAdminByEmail} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label="Correo" htmlFor="email" className="flex-1">
            <Input id="email" name="email" type="email" required autoComplete="off" placeholder="nombre@correo.com" />
          </Field>
          <SubmitButton size="md" block={false} className="w-full sm:w-auto">
            Hacer admin
          </SubmitButton>
        </form>
      </Card>

      <h2 className="mt-8 text-lg font-bold text-ink">
        Administradores <span className="font-normal text-ink/50">({admins.length})</span>
      </h2>
      <Card padded={false} className="mt-3">
        <UserList rows={admins} me={me} empty="No hay administradores." />
      </Card>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-lg font-bold text-ink">
          Clientes con cuenta <span className="font-normal text-ink/50">({rows.length - admins.length})</span>
        </h2>
        <form className="flex gap-2" role="search">
          <Input name="q" defaultValue={sp.q ?? ""} placeholder="Buscar correo o nombre" aria-label="Buscar" className="min-w-0 flex-1 sm:w-64" />
        </form>
      </div>
      <Card padded={false} className="mt-3">
        <UserList
          rows={customers}
          me={me}
          empty={q ? "Nadie coincide con la búsqueda." : "Todavía no hay clientes con cuenta."}
        />
      </Card>
    </div>
  );
}
