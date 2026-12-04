"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  PlayIcon,
} from "@/components/brand/icons";
import { cn } from "@/components/ui";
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

      <ul className="mt-8 columns-2 gap-3 sm:mt-10 sm:columns-3 sm:gap-4 lg:columns-4">
        {items.map((item, i) => (
          <li key={item.id} className="mb-3 break-inside-avoid sm:mb-4">
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Ver ${item.alt.toLowerCase()}`}
              className="group relative block w-full overflow-hidden rounded-2xl bg-ink/5 shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"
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

      {open !== null && (
        <Lightbox
          items={items}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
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
        poster={video.src}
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

  const go = useCallback(
    (d: number) => onIndex((index + d + items.length) % items.length),
    [index, items.length, onIndex],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  useEffect(() => closeRef.current?.focus(), []);

  return (
    <div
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
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-4 sm:px-20">
        <div
          className="relative flex h-full w-full items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          {item.video ? (
            <video
              key={item.id}
              src={item.video}
              poster={item.src}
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
        </div>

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
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white sm:hidden"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <p className="flex-1 text-center text-sm text-white/70">{item.alt}</p>
        <button
          type="button"
          aria-label="Siguiente"
          onClick={() => go(1)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white sm:hidden"
        >
          <ArrowRightIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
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
        "absolute top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:flex",
        side === "left" ? "left-4" : "right-4",
      )}
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}
