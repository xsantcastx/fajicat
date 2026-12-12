"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Card, Field, Input } from "@/components/ui";

export type ClientRow = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
};

export function ClientsTable({ clients }: { clients: ClientRow[] }) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(s) ||
        (c.email ?? "").toLowerCase().includes(s) ||
        (c.phone ?? "").includes(s),
    );
  }, [clients, q]);

  return (
    <>
      <Field className="mt-6" label="Buscar" htmlFor="client-search">
        <Input
          id="client-search"
          type="search"
          placeholder="Buscar por nombre, correo o teléfono…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </Field>

      <Card padded={false} className="mt-4 animate-fade-up overflow-hidden [animation-delay:60ms]">
        {/* Mobile: cards */}
        <ul className="divide-y divide-ink/10 sm:hidden">
          {filtered.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/clientes/${c.id}`}
                className="group flex min-h-16 items-center justify-between gap-3 p-4 transition-colors hover:bg-cream active:bg-ink/5"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{c.name}</p>
                  <p className="truncate text-sm text-ink/60">
                    {c.phone || "—"}
                  </p>
                  <p className="truncate text-sm text-ink/60">
                    {c.email || "—"}
                  </p>
                </div>
                <span
                  className="shrink-0 text-brand-orange transition-transform motion-safe:group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop: table */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full text-sm">
            <thead className="bg-cream text-left text-ink/60">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Teléfono</th>
                <th className="px-4 py-3">Correo</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {filtered.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-cream">
                  <td className="px-4 py-3 font-medium text-ink">
                    <Link
                      href={`/admin/clientes/${c.id}`}
                      className="hover:text-brand-orange"
                    >
                      {c.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink/70">{c.phone || "—"}</td>
                  <td className="px-4 py-3 text-ink/70">{c.email || "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/clientes/${c.id}`}
                      className="inline-flex h-10 items-center rounded-full px-3 text-sm font-semibold text-brand-orange-dark transition-colors hover:bg-brand-orange/10 active:bg-brand-orange/15"
                    >
                      Ver/Editar
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <p className="px-4 py-8 text-center text-ink/60">
            {q
              ? "Sin resultados para esa búsqueda."
              : "Aún no hay clientes. Crea el primero."}
          </p>
        )}
      </Card>

      <p className="mt-3 text-sm text-ink/60" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "cliente" : "clientes"}
        {q && ` (de ${clients.length})`}
      </p>
    </>
  );
}
