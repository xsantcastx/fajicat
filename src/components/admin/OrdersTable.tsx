"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { deleteOrdersAction } from "@/app/admin/actions";
import { Button, StatusBadge, cn } from "@/components/ui";
import { Collapse, SPRING_SOFT } from "@/components/motion";
import { SubmitButton } from "./SubmitButton";

export type OrderRow = {
  id: string;
  date: string; // preformatted on the server (avoids hydration drift)
  name: string;
  total: string; // preformatted COP
  channel: string;
  status: string;
  /** Same client + total + day as an older order: probably a double submit. */
  duplicate: boolean;
};

const pdfHref = (id: string) => `/admin/pedidos/${id}/factura/pdf?download=1`;

/**
 * Orders list: cards on phones, table from sm. Every row has a PDF download;
 * checkboxes + a bottom bar delete in bulk (with a confirm step).
 */
export function OrdersTable({
  orders,
  back,
  footer,
}: {
  orders: OrderRow[];
  /** Current URL so we come back to the same filters after deleting. */
  back: string;
  /** Desktop summary row content: [count label, revenue]. */
  footer?: [string, string];
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  // Selected rows dim while the delete is in flight, so they don't just vanish.
  const [deleting, setDeleting] = useState(false);

  // A fresh list from the server (after a delete or a filter change) clears
  // the selection instead of keeping ids of rows that no longer exist.
  const [seenOrders, setSeenOrders] = useState(orders);
  if (seenOrders !== orders) {
    setSeenOrders(orders);
    setSelected(new Set());
    setConfirming(false);
    setDeleting(false);
  }
  const rowState = (id: string) =>
    selected.has(id) && deleting ? "opacity-40" : undefined;

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allOn = orders.length > 0 && selected.size === orders.length;
  const dupIds = orders.filter((o) => o.duplicate).map((o) => o.id);
  const askDelete = (ids: string[]) => {
    setSelected(new Set(ids));
    setConfirming(true);
  };

  return (
    <>
      {dupIds.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-ink/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <b>{dupIds.length}</b> posible{dupIds.length === 1 ? "" : "s"} duplicado
            {dupIds.length === 1 ? "" : "s"}: mismo cliente, mismo total y mismo día. Se conserva el
            más antiguo.
          </p>
          <Button variant="secondary" onClick={() => setSelected(new Set(dupIds))}>
            Seleccionar duplicados
          </Button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
        {/* Mobile: cards */}
        <ul className="divide-y divide-ink/10 sm:hidden">
          {orders.map((o) => (
            <li
              key={o.id}
              className={cn(
                "flex items-stretch transition-[background-color,box-shadow,opacity] duration-200",
                selected.has(o.id) && "bg-brand-orange/5 shadow-[inset_3px_0_0_var(--color-brand-orange)]",
                rowState(o.id),
              )}
            >
              <label className="flex w-12 shrink-0 cursor-pointer items-center justify-center active:bg-ink/5">
                <input
                  type="checkbox"
                  checked={selected.has(o.id)}
                  onChange={() => toggle(o.id)}
                  aria-label={`Seleccionar ${o.name}`}
                  className="h-5 w-5 accent-brand-orange"
                />
              </label>
              <Link
                href={`/admin/pedidos/${o.id}`}
                className="min-w-0 flex-1 py-3 pr-2 transition-colors active:bg-ink/5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="min-w-0 truncate font-medium text-ink">{o.name}</p>
                  <p className="shrink-0 text-sm font-semibold text-ink">{o.total}</p>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-sm text-ink/55">
                  <span className="min-w-0 truncate">
                    #{o.id.slice(0, 8)} · {o.date}
                  </span>
                  {o.duplicate ? <DupBadge /> : <StatusBadge status={o.status} />}
                </div>
              </Link>
              <a
                href={pdfHref(o.id)}
                download
                aria-label={`Descargar PDF de ${o.name}`}
                className="flex w-12 shrink-0 items-center justify-center text-brand-orange transition-colors active:bg-brand-orange/10"
              >
                <DownloadIcon />
              </a>
            </li>
          ))}
        </ul>

        {/* Desktop: table */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full text-sm">
            <thead className="bg-cream text-left text-ink/60">
              <tr>
                <th className="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allOn}
                    onChange={() => setSelected(allOn ? new Set() : new Set(orders.map((o) => o.id)))}
                    aria-label="Seleccionar todos"
                    className="h-4 w-4 accent-brand-orange"
                  />
                </th>
                <th className="px-4 py-3">Pedido</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Canal</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {orders.map((o) => (
                <tr
                  key={o.id}
                  className={cn(
                    "transition-[background-color,opacity] duration-200 hover:bg-cream",
                    selected.has(o.id) && "bg-brand-orange/5 hover:bg-brand-orange/10",
                    rowState(o.id),
                  )}
                >
                  <td
                    className={cn(
                      "px-4 py-3 transition-shadow duration-200",
                      selected.has(o.id) && "shadow-[inset_3px_0_0_var(--color-brand-orange)]",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={selected.has(o.id)}
                      onChange={() => toggle(o.id)}
                      aria-label={`Seleccionar #${o.id.slice(0, 8)}`}
                      className="h-4 w-4 accent-brand-orange"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/pedidos/${o.id}`} className="font-medium text-ink hover:text-brand-orange">
                      #{o.id.slice(0, 8)}
                    </Link>
                    <div className="text-xs text-ink/60">{o.date}</div>
                  </td>
                  <td className="px-4 py-3">{o.name}</td>
                  <td className="px-4 py-3 tabular-nums">{o.total}</td>
                  <td className="px-4 py-3">{o.channel}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={o.status} />
                      {o.duplicate && <DupBadge />}
                    </div>
                  </td>
                  <td className="px-2 py-1.5">
                    <div className="flex justify-end gap-1">
                      <a
                        href={pdfHref(o.id)}
                        download
                        title="Descargar PDF"
                        className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 font-semibold text-brand-orange transition-colors hover:bg-brand-orange/10 active:bg-brand-orange/15"
                      >
                        <DownloadIcon /> PDF
                      </a>
                      <button
                        type="button"
                        onClick={() => askDelete([o.id])}
                        title="Eliminar"
                        aria-label={`Eliminar #${o.id.slice(0, 8)}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink/45 transition-colors hover:bg-red-50 hover:text-red-600 active:bg-red-100"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {footer && orders.length > 0 && (
                <tr className="bg-cream/50 font-semibold text-ink">
                  <td />
                  <td className="px-4 py-3">Total</td>
                  <td className="px-4 py-3 text-ink/60">{footer[0]}</td>
                  <td className="px-4 py-3 tabular-nums">{footer[1]}</td>
                  <td className="px-4 py-3" colSpan={3}>
                    <span className="text-xs font-normal text-ink/60">Solo pagados</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Collapse open={selected.size > 0}>
        <div className="h-32 sm:h-20" aria-hidden />
      </Collapse>
      <AnimatePresence>
        {selected.size > 0 && (
          <m.form
            key="bulk-bar"
            action={deleteOrdersAction}
            onSubmit={() => setDeleting(true)}
            data-sticky-bar
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={SPRING_SOFT}
            className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.08)] md:left-56"
          >
            <input type="hidden" name="back" value={back} />
            {[...selected].map((id) => (
              <input key={id} type="hidden" name="ids" value={id} />
            ))}
            <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center">
              <p
                className={cn(
                  "flex-1 text-sm transition-colors",
                  confirming ? "font-medium text-red-700" : "text-ink/75",
                )}
                aria-live="polite"
              >
                {confirming ? (
                  <>
                    ¿Eliminar <b>{selected.size}</b> pedido{selected.size === 1 ? "" : "s"}? No se puede
                    deshacer.
                  </>
                ) : (
                  <>
                    <b>{selected.size}</b> seleccionado{selected.size === 1 ? "" : "s"}
                  </>
                )}
              </p>
              <div className="grid grid-cols-2 gap-3 sm:flex">
                <Button
                  variant="secondary"
                  disabled={deleting}
                  onClick={() => {
                    if (confirming) setConfirming(false);
                    else setSelected(new Set());
                  }}
                >
                  {confirming ? "Cancelar" : "Quitar selección"}
                </Button>
                {confirming ? (
                  <SubmitButton variant="danger" pendingText="Eliminando…" block={false}>
                    Sí, eliminar
                  </SubmitButton>
                ) : (
                  <Button variant="danger" onClick={() => setConfirming(true)}>
                    Eliminar ({selected.size})
                  </Button>
                )}
              </div>
            </div>
          </m.form>
        )}
      </AnimatePresence>
    </>
  );
}

function DupBadge() {
  return (
    <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
      Duplicado?
    </span>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.69L6.28 8.47a.75.75 0 1 0-1.06 1.06l4.25 4.25a.75.75 0 0 0 1.06 0l4.25-4.25a.75.75 0 1 0-1.06-1.06l-2.97 2.97V2.75Z" />
      <path d="M3.5 13.75a.75.75 0 0 0-1.5 0v2.5A1.75 1.75 0 0 0 3.75 18h12.5A1.75 1.75 0 0 0 18 16.25v-2.5a.75.75 0 0 0-1.5 0v2.5a.25.25 0 0 1-.25.25H3.75a.25.25 0 0 1-.25-.25v-2.5Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
      <path d="M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5 5.5l.8 10.6a1.5 1.5 0 0 0 1.5 1.4h5.4a1.5 1.5 0 0 0 1.5-1.4L15 5.5M8.5 9v5M11.5 9v5" />
    </svg>
  );
}
