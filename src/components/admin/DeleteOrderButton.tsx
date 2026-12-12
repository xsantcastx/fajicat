"use client";

import { deleteOrderAction } from "@/app/admin/actions";
import { DeleteConfirm } from "./DeleteConfirm";

export function DeleteOrderButton({
  orderId,
  label,
  kind = "factura",
}: {
  orderId: string;
  label: string;
  kind?: "factura" | "pedido";
}) {
  return (
    <DeleteConfirm
      action={deleteOrderAction}
      fields={{ id: orderId }}
      triggerLabel={<>Eliminar {kind}</>}
      message={
        <>
          ¿Eliminar <b>{label}</b>? Esta acción no se puede deshacer y borra
          también sus líneas.
        </>
      }
    />
  );
}
