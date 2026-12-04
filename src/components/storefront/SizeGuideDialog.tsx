"use client";

import { useRef } from "react";
import { Button } from "@/components/ui";
import { SizeGuideContent } from "./SizeGuide";
import { SizeFinder } from "./SizeFinder";

/** "¿Qué talla elijo?" link + native <dialog> bottom sheet (focus-trapped, Esc / backdrop closes). */
export function SizeGuideDialog({ onPick }: { onPick?: (talla: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="ml-3 inline-flex min-h-10 items-center text-sm font-semibold text-brand-orange underline underline-offset-2"
      >
        ¿Qué talla elijo?
      </button>
      <dialog
        ref={ref}
        aria-label="Guía de tallas"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-3xl bg-white p-0 text-ink backdrop:bg-ink/50 sm:mx-auto sm:mb-auto sm:max-w-lg sm:rounded-3xl"
      >
        <div className="p-5 pb-safe sm:p-6">
          <SizeGuideContent />
          <div className="mt-5">
            <SizeFinder
              onPick={
                onPick &&
                ((t) => {
                  onPick(t);
                  ref.current?.close();
                })
              }
            />
          </div>
          <Button
            variant="secondary"
            size="lg"
            block
            className="mt-5"
            onClick={() => ref.current?.close()}
          >
            Cerrar
          </Button>
        </div>
      </dialog>
    </>
  );
}
