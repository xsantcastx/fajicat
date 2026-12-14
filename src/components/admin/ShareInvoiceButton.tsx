"use client";

import { useState, useSyncExternalStore } from "react";
import { Alert, Button, Spinner } from "@/components/ui";
import { whatsappNumber } from "@/lib/format";
import { getInvoiceLinkAction } from "@/app/admin/pedidos/[id]/factura/actions";

function canShareFiles() {
  try {
    if (typeof navigator === "undefined" || !navigator.canShare) return false;
    const probe = new File([""], "x.pdf", { type: "application/pdf" });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}
const noop = () => () => {};

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.95L2 22l5.2-1.5A9.9 9.9 0 1 0 12.04 2Zm5.8 14c-.25.7-1.45 1.33-2 1.4-.5.07-1.14.1-1.84-.12a16.8 16.8 0 0 1-1.67-.62c-2.94-1.27-4.86-4.23-5-4.43-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.6-.37.8-.37h.57c.18 0 .43-.07.67.52.25.6.85 2.07.92 2.22.08.15.13.32.03.52-.1.2-.15.32-.3.5-.15.17-.32.38-.45.51-.15.15-.3.31-.13.6.18.3.78 1.28 1.67 2.07 1.15 1.02 2.1 1.34 2.4 1.5.3.14.47.12.65-.07.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.72.82 2.02.96.3.15.5.22.57.35.07.12.07.72-.18 1.42Z" />
    </svg>
  );
}

export function ShareInvoiceButton({
  orderId,
  clientName,
  clientPhone,
  total,
  date,
}: {
  orderId: string;
  clientName: string;
  clientPhone?: string | null;
  total: string;
  date: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Server renders the WhatsApp fallback label; the client upgrades it.
  const canShare = useSyncExternalStore(noop, canShareFiles, () => false);

  const text = `Hola ${clientName}, te envío tu cuenta de cobro de Fajicat.\nFecha: ${date}\nTotal: ${total}`;

  async function openWhatsApp() {
    // Open the window synchronously (popup blockers), then fill in the URL.
    const win = window.open("", "_blank");
    let msg = text;
    try {
      msg += `\nDescarga el PDF: ${await getInvoiceLinkAction(orderId)}`;
    } catch {
      // send without the link rather than not at all
    }
    const url = `https://wa.me/${whatsappNumber(clientPhone)}?text=${encodeURIComponent(msg)}`;
    if (win) win.location.href = url;
    else window.location.href = url;
  }

  async function share() {
    setError("");
    if (!canShare) {
      await openWhatsApp();
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/admin/pedidos/${orderId}/factura/pdf`);
      if (!res.ok) throw new Error("No se pudo generar el PDF");
      const blob = await res.blob();
      const file = new File([blob], "fajicat-cuenta-de-cobro.pdf", {
        type: "application/pdf",
      });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "Cuenta de cobro", text });
      } else {
        await openWhatsApp();
      }
    } catch (e) {
      // AbortError = the user closed the share sheet; not a failure.
      if (!(e instanceof DOMException && e.name === "AbortError")) {
        setError(e instanceof Error ? e.message : "No se pudo compartir");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2 print:hidden">
      <Button variant="success" size="lg" block onClick={share} disabled={busy} aria-busy={busy}>
        {busy ? <Spinner /> : <WhatsAppIcon />}
        {busy ? "Preparando PDF…" : canShare ? "Compartir PDF" : "Enviar por WhatsApp"}
      </Button>
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  );
}
