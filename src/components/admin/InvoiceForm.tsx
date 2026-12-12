"use client";

import { useState } from "react";
import Link from "next/link";
import { Collapse } from "@/components/motion";
import { SubmitButton } from "./SubmitButton";
import {
  cn,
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

type Client = { id: string; name: string; prices?: Record<string, number> | null };

/** A client invoiced before, with what they ordered last time. */
export type FrequentClient = {
  id: string;
  name: string;
  count: number;
  lastAt: string; // ISO
  quantities: Record<string, number>;
};

const EMPTY_QTY = { XS: 0, S: 0, M: 0, L: 0, XL: 0 };

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    timeZone: "America/Bogota",
  });
}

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
  frequent = [],
  initial,
  defaultClientId,
  prices: pricesProp,
  action,
  submitLabel = "Crear factura",
  pendingLabel = "Creando factura…",
}: {
  clients: Client[];
  /** Most-invoiced clients; tapping one fills client + last order. */
  frequent?: FrequentClient[];
  initial?: InvoiceInitial;
  /** Preselected client when creating (from ?client=). */
  defaultClientId?: string;
  /** Real variant prices by size; falls back to the built-in constants. */
  prices?: Record<string, number>;
  action: (formData: FormData) => void | Promise<void>;
  submitLabel?: string;
  pendingLabel?: string;
}) {
  const [qty, setQty] = useState<Record<string, number>>(
    initial?.quantities ?? EMPTY_QTY,
  );
  const [clientId, setClientId] = useState(initial?.clientId ?? defaultClientId ?? "");
  const [filledFrom, setFilledFrom] = useState<FrequentClient | null>(null);
  // Client's wholesale prices win over catalog prices (server does the same).
  const clientPrices = clients.find((c) => c.id === clientId)?.prices ?? {};
  const PRICE: Record<string, number> = { ...PRICES, ...pricesProp };
  for (const [k, v] of Object.entries(clientPrices)) if (Number(v) > 0) PRICE[k] = Number(v);
  const hasClientPrices = Object.keys(clientPrices).length > 0;

  const pickClient = (id: string, fill: boolean) => {
    setClientId(id);
    const f = frequent.find((c) => c.id === id);
    if (fill && f) {
      setQty({ ...EMPTY_QTY, ...f.quantities });
      setFilledFrom(f);
    } else {
      setFilledFrom(null);
    }
  };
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

      {!initial && frequent.length > 0 && (
        <Card>
          <CardHeader
            title="Clientes frecuentes"
            description="Toca uno: se elige el cliente y se copia su último pedido."
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {frequent.map((f) => {
              const active = clientId === f.id;
              const units = Object.values(f.quantities).reduce((a, b) => a + b, 0);
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => pickClient(f.id, true)}
                  aria-pressed={active}
                  className={cn(
                    "flex min-h-14 items-center justify-between gap-3 rounded-2xl border px-4 py-2 text-left transition motion-safe:active:scale-[0.98]",
                    active
                      ? "border-brand-orange bg-brand-orange/10"
                      : "border-ink/10 bg-white hover:border-brand-orange/40 active:bg-cream",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink">{f.name}</span>
                    <span className="block text-sm text-ink/55">
                      {f.count} factura{f.count === 1 ? "" : "s"} · última {shortDate(f.lastAt)}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-brand-orange">
                    {units} u.
                  </span>
                </button>
              );
            })}
          </div>
        </Card>
      )}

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
              value={clientId}
              // Auto-fill from their last order only if nothing was typed yet
              onChange={(e) => pickClient(e.target.value, !initial && units === 0)}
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
        <Collapse open={hasClientPrices}>
          <p
            role="status"
            className="mb-2 rounded-xl bg-brand-orange/10 px-3 py-2 text-sm font-medium text-ink/80"
          >
            Usando los precios especiales de este cliente.
          </p>
        </Collapse>
        <Collapse open={filledFrom !== null && filledFrom.id === clientId}>
          {filledFrom && (
            <div
              role="status"
              className="mb-2 flex items-center justify-between gap-3 rounded-xl bg-brand-green/10 px-3 py-2 text-sm text-ink/75"
            >
              <span>Copiado del pedido del {shortDate(filledFrom.lastAt)}. Ajusta si cambió.</span>
              <button
                type="button"
                onClick={() => {
                  setQty(EMPTY_QTY);
                  setFilledFrom(null);
                }}
                className="h-10 shrink-0 rounded-full px-3 font-semibold text-brand-orange transition-colors active:bg-brand-orange/10"
              >
                Vaciar
              </button>
            </div>
          )}
        </Collapse>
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

      <StickyBar
        label={hasPromo ? "Total con promo" : "Total"}
        value={<span aria-live="polite">{cop(totalNum)}</span>}
      >
        <SubmitButton disabled={subtotal === 0} pendingText={pendingLabel} block={false}>
          {submitLabel}
        </SubmitButton>
      </StickyBar>
    </form>
  );
}
