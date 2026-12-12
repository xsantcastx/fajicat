"use client";

import Image from "next/image";
import * as m from "motion/react-m";
import { AnimatePresence, useIsPresent } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  PlayIcon,
} from "@/components/brand/icons";
import { cn } from "@/components/ui";
import { FADE } from "@/components/motion";
import type { GalleryItem } from "@/lib/gallery";

type Filter = "todo" | "fotos" | "videos";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "todo", label: "Todo" },
  { key: "fotos", label: "Fotos" },
  { key: "videos", label: "Videos" },
];

export function Gallery({
  mixed,
  photos,
  videos,
}: {
  mixed: GalleryItem[];
  photos: GalleryItem[];
  videos: GalleryItem[];
}) {
  const [filter, setFilter] = useState<Filter>("todo");
  const [open, setOpen] = useState<number | null>(null);
  const closeLightbox = useCallback(() => setOpen(null), []);

  const items = useMemo(
    () => (filter === "fotos" ? photos : filter === "videos" ? videos : mixed),
    [filter, mixed, photos, videos],
  );

  const counts: Record<Filter, number> = {
    todo: mixed.length,
    fotos: photos.length,
    videos: videos.length,
  };

  return (
    <>
      <div
        role="tablist"
        aria-label="Filtrar galería"
        className="mx-auto flex w-full max-w-sm rounded-full border border-ink/10 bg-white p-1 shadow-card"
      >
        {FILTERS.map((f) => (
          <button
            key={f.key}
            role="tab"
            type="button"
            aria-selected={filter === f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition",
              filter === f.key
                ? "bg-brand-orange text-white shadow"
                : "text-ink/65 hover:text-ink",
            )}
          >
            {f.label}
            <span
              className={cn(
                "text-xs font-medium",
                filter === f.key ? "text-white/80" : "text-ink/40",
              )}
            >
              {counts[f.key]}
            </span>
          </button>
        ))}
      </div>

      <ul
        key={filter}
        className="mt-8 columns-2 gap-3 sm:mt-10 sm:columns-3 sm:gap-4 lg:columns-4"
      >
        {items.map((item, i) => (
          <li
            key={item.id}
            className="mb-3 animate-fade-up break-inside-avoid sm:mb-4"
            style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}
          >
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Ver ${item.alt.toLowerCase()}`}
              className="group relative block w-full overflow-hidden rounded-2xl bg-ink/5 shadow-card transition hover:shadow-float motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"
            >
              {item.video ? (
                <Tile video={item} />
              ) : (
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={item.w}
                  height={item.h}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="h-auto w-full transition duration-500 group-hover:scale-[1.03]"
                />
              )}
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {open !== null && items[open] && (
          <Lightbox
            key="lightbox"
            items={items}
            index={open}
            onIndex={setOpen}
            onClose={closeLightbox}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/** Muted looping clip that only plays while on screen. */
function Tile({ video }: { video: GalleryItem }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <video
        ref={ref}
        src={video.video}
        poster={video.src || undefined}
        width={video.w}
        height={video.h}
        muted
        loop
        playsInline
        preload="none"
        aria-label={video.alt}
        className="h-auto w-full"
      />
      <span className="absolute left-2.5 top-2.5 inline-flex h-8 items-center gap-1 rounded-full bg-ink/60 px-2.5 text-xs font-semibold text-white backdrop-blur">
        <PlayIcon className="h-3.5 w-3.5" />
        Video
      </span>
    </>
  );
}

function Lightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: GalleryItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const item = items[index];
  const touchX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const isPresent = useIsPresent();

  const go = useCallback(
    (d: number) => onIndex((index + d + items.length) % items.length),
    [index, items.length, onIndex],
  );

  useEffect(() => {
    // Closing: ignore keys during the exit fade so an arrow can't reopen it.
    if (!isPresent) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        // Keep focus inside the dialog.
        // Phone and desktop arrows both exist in the DOM; skip the hidden set.
        const nodes = Array.from(
          dialogRef.current?.querySelectorAll<HTMLElement>(
            "button, [href], video[controls], [tabindex]:not([tabindex='-1'])",
          ) ?? [],
        ).filter((n) => n.getClientRects().length > 0);
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || !dialogRef.current?.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !dialogRef.current?.contains(active))) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose, isPresent]);

  // Move focus in on open, hand it back to the thumbnail on close.
  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => trigger?.focus?.();
  }, []);

  return (
    <m.div
      ref={dialogRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={FADE}
      role="dialog"
      aria-modal="true"
      aria-label={item.alt}
      className="fixed inset-0 z-50 flex flex-col bg-ink/95 backdrop-blur-sm"
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 text-white/70">
        <span className="text-sm tabular-nums">
          {index + 1} / {items.length}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:bg-white/25 motion-safe:active:scale-95"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-4 sm:px-20">
        <m.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={FADE}
          className="relative flex h-full w-full items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={item.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="flex h-full w-full items-center justify-center"
          >
          {item.video ? (
            <video
              key={item.id}
              src={item.video}
              poster={item.src || undefined}
              autoPlay
              muted
              loop
              playsInline
              controls
              aria-label={item.alt}
              className="max-h-full max-w-full rounded-2xl"
            />
          ) : (
            <Image
              key={item.id}
              src={item.src}
              alt={item.alt}
              width={item.w}
              height={item.h}
              sizes="100vw"
              className="h-auto max-h-full w-auto max-w-full rounded-2xl object-contain"
              style={{ maxHeight: "calc(100dvh - 9rem)" }}
            />
          )}
          </m.div>
          </AnimatePresence>
        </m.div>

        <NavButton side="left" onClick={() => go(-1)} />
        <NavButton side="right" onClick={() => go(1)} />
      </div>

      <div
        className="flex items-center gap-3 px-4 pb-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Anterior"
          onClick={() => go(-1)}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:bg-white/25 motion-safe:active:scale-95 sm:hidden"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <div className="flex-1" />
        <button
          type="button"
          aria-label="Siguiente"
          onClick={() => go(1)}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:bg-white/25 motion-safe:active:scale-95 sm:hidden"
        >
          <ArrowRightIcon className="h-5 w-5" />
        </button>
      </div>
    </m.div>
  );
}

function NavButton({
  side,
  onClick,
}: {
  side: "left" | "right";
  onClick: () => void;
}) {
  const Icon = side === "left" ? ArrowLeftIcon : ArrowRightIcon;
  return (
    <button
      type="button"
      aria-label={side === "left" ? "Anterior" : "Siguiente"}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "absolute top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:bg-white/25 sm:flex",
        side === "left" ? "left-4" : "right-4",
      )}
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}
