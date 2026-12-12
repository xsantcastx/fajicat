"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import {
  type RangeKey,
  type ResolvedRange,
  rangeHref,
  rangePresets,
  toISODate,
} from "@/lib/dateRange";
import { Button, Spinner, cn } from "@/components/ui";
import { SPRING_SOFT } from "@/components/motion";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "@/components/brand/icons";

const WEEKDAYS = ["L", "M", "M", "J", "V", "S", "D"];
const MONTH_FMT = new Intl.DateTimeFormat("es-CO", { month: "long", year: "numeric", timeZone: "UTC" });
const SHORT_FMT = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", timeZone: "UTC" });

/** ISO "YYYY-MM-DD" ↔ UTC-midnight Date: pure calendar math, no timezone drift. */
const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const iso = (d: Date) => d.toISOString().slice(0, 10);
const short = (s: string) => SHORT_FMT.format(parse(s));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * One control for the period: a button showing the current range that opens
 * a sheet (bottom sheet on phones, popover on desktop) with quick presets
 * and a calendar where you tap the first and last day.
 */
export function DateRangePicker({
  resolved,
  basePath,
  keep = {},
}: {
  resolved: ResolvedRange;
  basePath: string;
  /** Other query params to preserve (e.g. status filter). */
  keep?: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const fromISO = toISODate(resolved.from);
  const toISO = toISODate(resolved.to);
  const [open, setOpen] = useState(false);
  const [navigating, startNavigation] = useTransition();
  const triggerRef = useRef<HTMLButtonElement>(null);

  const go = (next: { range: RangeKey; from?: string; to?: string }) => {
    setOpen(false);
    startNavigation(() => router.push(rangeHref(basePath, next, keep)));
  };
  const closePanel = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const span = fromISO === toISO ? short(fromISO) : `${short(fromISO)} – ${short(toISO)}`;

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-busy={navigating}
        className={cn(
          "flex min-h-12 w-full items-center gap-3 rounded-2xl border bg-white px-4 py-2 text-left shadow-sm transition motion-safe:active:scale-[0.99] sm:w-auto sm:min-w-72",
          open ? "border-brand-orange/60" : "border-ink/10 hover:border-brand-orange/40",
        )}
      >
        <CalendarGlyph className="h-5 w-5 shrink-0 text-brand-orange" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold capitalize text-ink">{resolved.label}</span>
          {resolved.key !== "custom" && <span className="block text-xs text-ink/55">{span}</span>}
        </span>
        {navigating ? (
          <span className="flex items-center gap-1.5 text-sm font-semibold text-ink/60" role="status">
            <Spinner className="h-4 w-4" /> Cargando…
          </span>
        ) : (
          <span className="text-sm font-semibold text-brand-orange">Cambiar</span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <Panel
            key="panel"
            activeKey={resolved.key}
            fromISO={fromISO}
            toISO={toISO}
            onClose={closePanel}
            onPick={go}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function Panel({
  activeKey,
  fromISO,
  toISO,
  onClose,
  onPick,
}: {
  activeKey: RangeKey;
  fromISO: string;
  toISO: string;
  onClose: () => void;
  onPick: (next: { range: RangeKey; from?: string; to?: string }) => void;
}) {
  const [start, setStart] = useState<string | null>(fromISO);
  const [end, setEnd] = useState<string | null>(toISO);
  const [month, setMonth] = useState(() => {
    const d = parse(toISO);
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
  });

  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const tap = (day: string) => {
    if (!start || end) {
      setStart(day);
      setEnd(null);
    } else if (day < start) {
      setEnd(start);
      setStart(day);
    } else {
      setEnd(day);
    }
  };

  const shiftMonth = (n: number) =>
    setMonth((m) => new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + n, 1)));

  // Monday-first grid for the visible month
  const lead = (month.getUTCDay() + 6) % 7;
  const daysIn = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: daysIn }, (_, i) =>
      iso(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), i + 1))),
    ),
  ];

  return (
    <>
      <m.div
        className="fixed inset-0 z-40 bg-ink/30 sm:bg-transparent"
        onClick={onClose}
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
      />
      <m.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-label="Elegir período"
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.14 } }}
        transition={SPRING_SOFT}
        className="origin-bottom outline-none sm:origin-top-left fixed inset-x-0 bottom-0 z-50 max-h-[90vh] overflow-y-auto rounded-t-3xl bg-white p-4 pb-6 shadow-2xl sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-full sm:mt-2 sm:w-[22rem] sm:rounded-2xl sm:border sm:border-ink/10"
      >
        <div className="mb-3 flex items-center justify-between">
          <p className="font-semibold text-ink">Período</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 active:bg-ink/10"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {rangePresets().map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => onPick({ range: p.key })}
              className={cn(
                "h-10 rounded-full px-2 text-sm font-semibold transition motion-safe:active:scale-95",
                activeKey === p.key
                  ? "bg-brand-orange text-white"
                  : "border border-ink/10 text-ink/70 hover:border-brand-orange/40 hover:text-brand-orange active:bg-ink/5",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-4 border-t border-ink/10 pt-3">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => shiftMonth(-1)} aria-label="Mes anterior" className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-ink/5 active:bg-ink/10">
              <ArrowLeftIcon className="h-4 w-4" />
            </button>
            <p className="text-sm font-semibold text-ink">{cap(MONTH_FMT.format(month))}</p>
            <button type="button" onClick={() => shiftMonth(1)} aria-label="Mes siguiente" className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-ink/5 active:bg-ink/10">
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-1 grid grid-cols-7 text-center text-xs font-medium text-ink/45">
            {WEEKDAYS.map((w, i) => (
              <span key={i} className="py-1">{w}</span>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {cells.map((day, i) => {
              if (!day) return <span key={`e${i}`} />;
              const isEdge = day === start || day === end;
              const inRange = start && end && day > start && day < end;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => tap(day)}
                  className={cn(
                    "h-11 text-sm tabular-nums transition-colors sm:h-10",
                    isEdge && "rounded-full bg-brand-orange font-semibold text-white",
                    inRange && "bg-brand-orange/10 text-ink",
                    !isEdge && !inRange && "rounded-full text-ink/80 hover:bg-ink/5 active:bg-ink/10",
                  )}
                >
                  {Number(day.slice(8))}
                </button>
              );
            })}
          </div>

          <p className="mt-2 text-center text-sm text-ink/60">
            {start && end
              ? `${short(start)} – ${short(end)}`
              : "Toca el último día"}
          </p>
          <Button
            type="button"
            block
            className="mt-3"
            disabled={!start || !end}
            onClick={() => start && end && onPick({ range: "custom", from: start, to: end })}
          >
            Aplicar fechas
          </Button>
        </div>
      </m.div>
    </>
  );
}

function CalendarGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className={className} aria-hidden>
      <rect x="3.5" y="5" width="17" height="15" rx="3" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

export type { ResolvedRange, RangeKey };
