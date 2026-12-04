"use client";

import { useState } from "react";
import { deleteOrderAction } from "@/app/admin/actions";
import { Alert, Button } from "@/components/ui";
import { SubmitButton } from "./SubmitButton";

export function DeleteOrderButton({
  orderId,
  label,
}: {
  orderId: string;
  label: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <Button
        variant="danger"
        size="lg"
        block
        className="mt-4"
        onClick={() => setConfirming(true)}
      >
        Eliminar factura
      </Button>
    );
  }

  return (
    <form action={deleteOrderAction} className="mt-4">
      <input type="hidden" name="id" value={orderId} />
      <Alert tone="error">
        ¿Eliminar <b>{label}</b>? Esta acción no se puede deshacer y borra
        también sus líneas.
      </Alert>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <SubmitButton variant="danger" pendingText="Eliminando…">
          Sí, eliminar
        </SubmitButton>
        <Button
          variant="secondary"
          size="lg"
          block
          onClick={() => setConfirming(false)}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
