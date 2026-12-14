"use client";

import { useRef } from "react";
import { Button } from "@/components/ui";
import { CloseIcon } from "@/components/brand/icons";
import { SizeGuideContent } from "./SizeGuide";
import { SizeFinder, type SizeStatus } from "./SizeFinder";

/**
 * "¿Qué talla elijo?" link + native <dialog> bottom sheet (focus-trapped, Esc / backdrop closes).
 * Opening is CSS only: the sheet rises on phones and fades up on desktop each
 * time `open` is set, and the backdrop fades in with it.
 */
export function SizeGuideDialog({
  onPick,
  availability,
}: {
  onPick?: (talla: string) => void;
  /** Whether this product can be bought in a size; sold-out sizes are not offered. */
  availability?: (talla: string) => SizeStatus;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="ml-3 inline-flex min-h-10 items-center text-sm font-semibold text-brand-orange underline underline-offset-2 transition hover:text-brand-orange-dark motion-safe:active:scale-95"
      >
        ¿Qué talla elijo?
      </button>
      <dialog
        ref={ref}
        aria-label="Guía de tallas"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-3xl bg-white p-0 text-ink shadow-float backdrop:bg-ink/50 open:animate-sheet-up backdrop:animate-fade-in sm:mx-auto sm:mb-auto sm:max-w-lg sm:rounded-3xl sm:open:animate-fade-up"
      >
        {/* Zero-height sticky row: the close button stays reachable while the sheet scrolls. */}
        <div className="sticky top-0 z-10 flex h-0 justify-end">
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar guía de tallas"
            className="mr-3 mt-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/90 text-ink/70 shadow-sm ring-1 ring-ink/10 backdrop-blur transition hover:bg-cream hover:text-ink motion-safe:active:scale-90"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5 pb-safe sm:p-6 [&>h2]:pr-12">
          <SizeGuideContent />
          <div className="mt-5">
            <SizeFinder
              availability={availability}
              onPick={
                onPick &&
                ((t) => {
                  onPick(t);
                  close();
                })
              }
            />
          </div>
          <Button variant="secondary" size="lg" block className="mt-5" onClick={close}>
            Cerrar
          </Button>
        </div>
      </dialog>
    </>
  );
}
