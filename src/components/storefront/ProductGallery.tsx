"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { Product } from "@/lib/types";
import { cn } from "@/components/ui";
import { FADE } from "@/components/motion";

export function ProductGallery({ product }: { product: Product }) {
  const images = product.images ?? [];
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-ink/10 bg-gradient-to-br from-brand-blue/10 to-brand-green/10 p-6">
        <Image
          src="/logo.jpg"
          alt={product.name}
          width={470}
          height={215}
          className="h-auto w-4/5 mix-blend-multiply opacity-95"
        />
      </div>
    );
  }

  const index = images[active] ? active : 0;
  const current = images[index];

  return (
    <div className="min-w-0">
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-ink/10 bg-cream">
        {/* Overlapping crossfade: the outgoing photo fades while the next one
            fades in on top. initial={false} keeps the first (LCP) image visible
            on first paint. */}
        <AnimatePresence initial={false}>
          <m.div
            key={current.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ ...FADE, duration: 0.28 }}
          >
            <Image
              src={current.url}
              alt={current.alt ?? product.name}
              fill
              priority={index === 0}
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </m.div>
        </AnimatePresence>
        {images.length > 1 && (
          <span
            aria-hidden
            className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-ink/70 shadow-sm backdrop-blur"
          >
            {index + 1} / {images.length}
          </span>
        )}
      </div>
      {images.length > 1 && (
        // Scrolls sideways on phones instead of wrapping; p-1 keeps the
        // selected ring from being clipped by the scroll container.
        <div className="-mx-1 mt-2 flex gap-2.5 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden">
          {images.map((img, i) => {
            const selected = i === index;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Ver imagen ${i + 1} de ${images.length}`}
                aria-current={selected ? "true" : undefined}
                className={cn(
                  "relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border transition motion-safe:active:scale-95",
                  selected
                    ? "border-transparent ring-2 ring-brand-orange ring-offset-2"
                    : "border-ink/10 opacity-70 hover:opacity-100 hover:border-ink/30",
                )}
              >
                <Image src={img.url} alt="" fill className="object-cover" sizes="64px" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
