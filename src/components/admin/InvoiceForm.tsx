"use client";

import { useState } from "react";
import Link from "next/link";
import { SubmitButton } from "./SubmitButton";
import { Card, CardHeader, Field, Input, Select, Textarea } from "@/components/ui";

const SIZES = ["XS", "S", "M", "L", "XL"] as const;
const PRICES: Record<string, number> = {
  XS: 20000,
  S: 21000,
  M: 21000,
  L: 23000,
  XL: 27000,
};

function cop(n: number) {
  return "$" + Math.round(n).toLocaleString("es-CO");
}

type Client = { id: string; name: string };

export type InvoiceInitial = {
  orderId: string;
  clientId: string;
  date: string; // YYYY-MM-DD
  quantities: Record<string, number>;
  totalOverride: string; // empty if none
  notes: string;
};

function todayInBogota() {
  // en-CA formats as YYYY-MM-DD
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
}

export function InvoiceForm({
  clients,
  initial,
  action,
  submitLabel = "Crear factura",
  pendingLabel = "Creando factura…",
}: {
  clients: Client[];
  initial?: InvoiceInitial;
  action: (formData: FormData) => void | Promise<void>;
  submitLabel?: string;
  pendingLabel?: string;
}) {
  const [qty, setQty] = useState<Record<string, number>>(
    initial?.quantities ?? { XS: 0, S: 0, M: 0, L: 0, XL: 0 },
  );
  const subtotal = SIZES.reduce((s, k) => s + qty[k] * PRICES[k], 0);
  const units = SIZES.reduce((s, k) => s + qty[k], 0);

  const [totalOverride, setTotalOverride] = useState<string>(
    initial?.totalOverride ?? "",
  );
  const totalNum = totalOverride === "" ? subtotal : Number(totalOverride) || 0;
  const hasPromo = totalOverride !== "" && totalNum !== subtotal;

  const setSize = (s: string, v: number) =>
    setQty((q) => ({ ...q, [s]: Math.max(0, Math.min(999, v)) }));

  return (
    <form action={action} className="mt-6 space-y-4 pb-28 sm:space-y-6 sm:pb-0">
      {initial && <input type="hidden" name="order_id" value={initial.orderId} />}

      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Cliente"
            htmlFor="client_id"
            hint={
              <>
                ¿No está?{" "}
                <Link href="/admin/clientes/nuevo" className="font-semibold text-brand-orange">
                  Crear cliente
                </Link>
              </>
            }
          >
            <Select
              id="client_id"
              name="client_id"
              required
              defaultValue={initial?.clientId ?? ""}
            >
              <option value="" disabled>
                Selecciona un cliente…
              </option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Fecha" htmlFor="date">
            <Input
              id="date"
              name="date"
              type="date"
              defaultValue={initial?.date ?? todayInBogota()}
            />
          </Field>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Cantidades por talla"
          description={units > 0 ? `${units} unidad${units === 1 ? "" : "es"}` : "Usa + y − para agregar"}
        />
        <ul className="divide-y divide-ink/10">
          {SIZES.map((s) => (
            <li key={s} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">
                  Talla <span className="text-brand-orange">{s}</span>
                </p>
                <p className="text-sm text-ink/55">
                  {cop(PRICES[s])}
                  {qty[s] > 0 && (
                    <span className="font-semibold text-ink"> · {cop(qty[s] * PRICES[s])}</span>
                  )}
                </p>
              </div>
              <div className="flex items-center rounded-full border border-ink/15 bg-white">
                <button
                  type="button"
                  onClick={() => setSize(s, qty[s] - 1)}
                  disabled={qty[s] === 0}
                  aria-label={`Quitar una talla ${s}`}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-xl text-ink/70 transition hover:bg-cream disabled:opacity-30"
                >
                  −
                </button>
                <input
                  name={`qty_${s}`}
                  type="number"
                  inputMode="numeric"
                  min="0"
                  aria-label={`Cantidad talla ${s}`}
                  value={qty[s]}
                  onFocus={(e) => e.currentTarget.select()}
                  onChange={(e) => setSize(s, Number(e.target.value) || 0)}
                  className="h-11 w-12 [appearance:textfield] bg-transparent text-center text-base font-semibold text-ink outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  onClick={() => setSize(s, qty[s] + 1)}
                  aria-label={`Agregar una talla ${s}`}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-xl text-brand-orange transition hover:bg-brand-orange/10"
                >
                  +
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between border-t border-ink/10 pt-3 font-bold text-ink">
          <span>Subtotal</span>
          <span>{cop(subtotal)}</span>
        </div>
      </Card>

      <Card>
        <div className="grid gap-4">
          <Field
            label="Total con promoción (opcional)"
            htmlFor="total"
            hint={
              hasPromo ? (
                <span className="font-semibold text-brand-green-dark">
                  Ahorro: {cop(Math.max(0, subtotal - totalNum))} · aparecerá como
                  &quot;Total con promo&quot;
                </span>
              ) : (
                "Déjalo vacío para cobrar el subtotal."
              )
            }
          >
            <Input
              id="total"
              name="total"
              type="number"
              inputMode="numeric"
              min="0"
              value={totalOverride}
              placeholder={String(subtotal)}
              onChange={(e) => setTotalOverride(e.target.value)}
            />
          </Field>
          <Field label="Notas (opcional)" htmlFor="notes">
            <Textarea id="notes" name="notes" rows={3} defaultValue={initial?.notes ?? ""} />
          </Field>
        </div>
      </Card>

      {/* Sticky summary + submit on phones; inline on desktop */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink/10 bg-white/95 px-4 pt-3 pb-safe shadow-float backdrop-blur sm:static sm:z-auto sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none">
        <div className="flex items-center gap-3 sm:justify-end">
          <div className="min-w-0 flex-1 sm:flex-none sm:text-right">
            <p className="text-xs text-ink/55">{hasPromo ? "Total con promo" : "Total"}</p>
            <p className="truncate text-lg font-bold text-ink">{cop(totalNum)}</p>
          </div>
          <SubmitButton disabled={subtotal === 0} pendingText={pendingLabel} block={false}>
            {submitLabel}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
