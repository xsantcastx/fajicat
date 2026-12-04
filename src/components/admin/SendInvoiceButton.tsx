"use client";

import { useState } from "react";
import Link from "next/link";
import {
  sendInvoiceEmail,
  invoiceEmailReady,
  type InvoiceEmail,
} from "@/lib/emailjs";
import { Alert, Button, Spinner } from "@/components/ui";

export function SendInvoiceButton(props: InvoiceEmail) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [error, setError] = useState("");

  if (!invoiceEmailReady()) {
    return (
      <Alert tone="warning" className="print:hidden">
        Email de factura no configurado. Define{" "}
        <code>NEXT_PUBLIC_EMAILJS_TEMPLATE_INVOICE_ID</code>.
      </Alert>
    );
  }

  if (!props.to) {
    return (
      <Alert tone="warning" className="print:hidden">
        El cliente no tiene correo.{" "}
        <Link href="/admin/clientes" className="font-semibold underline">
          Agrégalo en Clientes
        </Link>{" "}
        para enviarle la factura.
      </Alert>
    );
  }

  async function send() {
    setStatus("sending");
    setError("");
    try {
      await sendInvoiceEmail(props);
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
        {status === "sent" && "✓ Enviada por correo"}
        {(status === "idle" || status === "error") && "Enviar por correo"}
      </Button>
      {status === "sent" && (
        <p className="text-center text-sm text-ink/55 sm:text-left">
          Enviada a {props.to}
        </p>
      )}
      {status === "error" && (
        <p className="text-sm text-red-600">No se pudo enviar: {error}</p>
      )}
    </div>
  );
}
