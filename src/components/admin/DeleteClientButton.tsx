"use client";

import { useState } from "react";
import { deleteClientAction } from "@/app/admin/actions";
import { Alert, Button } from "@/components/ui";
import { SubmitButton } from "./SubmitButton";

export function DeleteClientButton({
  clientId,
  clientName,
}: {
  clientId: string;
  clientName: string;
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
        Eliminar cliente
      </Button>
    );
  }

  return (
    <form action={deleteClientAction} className="mt-4">
      <input type="hidden" name="id" value={clientId} />
      <Alert tone="error">
        ¿Eliminar <b>{clientName}</b>? Esta acción no se puede deshacer.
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
