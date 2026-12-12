"use client";

import { deleteClientAction } from "@/app/admin/actions";
import { DeleteConfirm } from "./DeleteConfirm";

export function DeleteClientButton({
  clientId,
  clientName,
}: {
  clientId: string;
  clientName: string;
}) {
  return (
    <DeleteConfirm
      className="mt-4"
      action={deleteClientAction}
      fields={{ id: clientId }}
      triggerLabel="Eliminar cliente"
      message={
        <>
          ¿Eliminar <b>{clientName}</b>? Esta acción no se puede deshacer.
        </>
      }
    />
  );
}
