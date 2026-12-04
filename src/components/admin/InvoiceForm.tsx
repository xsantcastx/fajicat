"use client";

import { useState } from "react";
import Link from "next/link";
import { SubmitButton } from "./SubmitButton";
import {
  Card,
  CardHeader,
  Checkbox,
  Field,
  Input,
  Select,
  Stepper,
  StickyBar,
  Textarea,
} from "@/components/ui";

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
  paid: boolean;
  /** false once the order is shipped/delivered/cancelled (status not editable here). */
  paidEditable?: boolean;
};

function todayInBogota() {
  // en-CA formats as YYYY-MM-DD
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
}

export function InvoiceForm({
  clients,
  initial,
  defaultClientId,
  prices: pricesProp,
  action,
  submitLabel = "Crear factura",
  pendingLabel = "Creando factura…",
}: {
  clients: Client[];
  initial?: InvoiceInitial;
  /** Preselected client when creating (from ?client=). */
  defaultClientId?: string;
  /** Real variant prices by size; falls back to the built-in constants. */
  prices?: Record<string, number>;
  action: (formData: FormData) => void | Promise<void>;
  submitLabel?: string;
  pendingLabel?: string;
}) {
  const PRICE = { ...PRICES, ...pricesProp };
  const [qty, setQty] = useState<Record<string, number>>(
    initial?.quantities ?? { XS: 0, S: 0, M: 0, L: 0, XL: 0 },
  );
  const subtotal = SIZES.reduce((s, k) => s + qty[k] * PRICE[k], 0);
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
                <Link href="/admin/clientes/nuevo?next=/admin/facturas/nueva" className="font-semibold text-brand-orange">
                  Crear cliente
                </Link>
              </>
            }
          >
            <Select
              id="client_id"
              name="client_id"
              required
              defaultValue={initial?.clientId ?? defaultClientId ?? ""}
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
                  {cop(PRICE[s])}
                  {qty[s] > 0 && (
                    <span className="font-semibold text-ink"> · {cop(qty[s] * PRICE[s])}</span>
                  )}
                </p>
              </div>
              <Stepper
                editable
                name={`qty_${s}`}
                label={`talla ${s}`}
                value={qty[s]}
                max={999}
                onChange={(v) => setSize(s, v)}
              />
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
          {initial?.paidEditable !== false && (
            <Checkbox
              name="paid"
              defaultChecked={initial?.paid ?? true}
              label="Ya está pagada"
              hint="Desmárcala si el cliente aún no paga: quedará como pendiente."
            />
          )}
          <Field label="Notas (opcional)" htmlFor="notes">
            <Textarea id="notes" name="notes" rows={3} defaultValue={initial?.notes ?? ""} />
          </Field>
        </div>
      </Card>

      <StickyBar label={hasPromo ? "Total con promo" : "Total"} value={cop(totalNum)}>
        <SubmitButton disabled={subtotal === 0} pendingText={pendingLabel} block={false}>
          {submitLabel}
        </SubmitButton>
      </StickyBar>
    </form>
  );
}
