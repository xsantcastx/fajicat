"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui";

/** Copies a PNG to the clipboard so it can be pasted straight into Canva, WhatsApp, etc. */
export function CopyImageButton({ src }: { src: string }) {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  // Decided after mount so server and first client render match.
  const [canCopy, setCanCopy] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time feature detection
    setCanCopy("ClipboardItem" in window && !!navigator.clipboard?.write);
  }, []);

  async function copy() {
    try {
      // Pass a promise so Safari keeps the user gesture while the image loads.
      const blob = fetch(src).then((r) => r.blob());
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setState("ok");
    } catch {
      setState("fail");
    }
    setTimeout(() => setState("idle"), 2500);
  }

  if (!canCopy) return null;
  return (
    <Button type="button" variant="secondary" onClick={copy}>
      {state === "ok" ? "¡Copiado!" : state === "fail" ? "No se pudo copiar" : "Copiar imagen"}
    </Button>
  );
}
