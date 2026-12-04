"use client";

import { useEffect, useRef, useState } from "react";

const A4_WIDTH_PX = 794; // 210mm at 96dpi

/**
 * Scales the fixed-width A4 invoice down to fit the screen (phones), using
 * CSS zoom so the layout box shrinks too — no horizontal scrolling.
 * Print always renders at 100% (see .factura-zoom in the page styles).
 */
export function InvoicePreview({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setZoom(Math.min(1, entry.contentRect.width / A4_WIDTH_PX));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="w-full">
      <div className="factura-zoom" style={{ zoom }}>
        {children}
      </div>
    </div>
  );
}
