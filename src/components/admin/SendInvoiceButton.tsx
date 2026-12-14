"use client";

import { useState } from "react";
import Link from "next/link";
import {
  sendInvoiceEmail,
  invoiceEmailReady,
  type InvoiceEmail,
} from "@/lib/emailjs";
import { Alert, Button, Spinner } from "@/components/ui";
import { getInvoiceLinkAction } from "@/app/admin/pedidos/[id]/factura/actions";

export function SendInvoiceButton({
  orderId,
  clientId,
  ...props
}: Omit<InvoiceEmail, "link"> & { orderId: string; clientId: string | null }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [error, setError] = useState("");

  if (!invoiceEmailReady()) {
    return (
      <Alert tone="warning" className="print:hidden">
        El envío por correo todavía no está activado. Por ahora usa
        &quot;Descargar PDF&quot; o WhatsApp.
      </Alert>
    );
  }

  if (!props.to) {
    return (
      <Alert tone="warning" className="print:hidden">
        Este cliente no tiene correo.{" "}
        {clientId ? (
          <Link
            href={`/admin/clientes/${clientId}`}
            className="font-semibold underline"
          >
            Agrégalo
          </Link>
        ) : (
          <Link href="/admin/clientes" className="font-semibold underline">
            Agrégalo en Clientes
          </Link>
        )}{" "}
        para enviarle la factura por correo.
      </Alert>
    );
  }

  async function send() {
    setStatus("sending");
    setError("");
    try {
      const link = await getInvoiceLinkAction(orderId);
      await sendInvoiceEmail({ ...props, link });
      setStatus("sent");
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <div className="flex flex-col gap-2 print:hidden">
      <Button
        variant="success"
        size="lg"
        block
        onClick={send}
        disabled={status === "sending" || status === "sent"}
        title={props.to}
      >
        {status === "sending" && (
          <>
            <Spinner /> Enviando…
          </>
        )}
        {status === "sent" && "Enviada por correo"}
        {(status === "idle" || status === "error") && "Enviar por correo"}
      </Button>
      {status === "sent" && (
        <Alert tone="success">
          <span
            aria-hidden="true"
            className="mr-1.5 inline-block animate-pop-in font-bold"
          >
            ✓
          </span>
          Enviada a {props.to}
        </Alert>
      )}
      {status === "error" && (
        <Alert tone="error">No se pudo enviar: {error}</Alert>
      )}
    </div>
  );
}
