"use client";

import { deleteProduct } from "@/app/admin/actions";
import { DangerZone } from "@/components/ui";
import { DeleteConfirm } from "./DeleteConfirm";

export function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  return (
    <DangerZone
      description={
        <>
          ¿Solo quieres que deje de venderse? Cambia el estado a{" "}
          <b>Archivado</b> en lugar de eliminar: se oculta de la tienda y no
          pierdes nada.
        </>
      }
    >
      <DeleteConfirm
        action={deleteProduct}
        fields={{ id: productId }}
        triggerLabel="Eliminar producto"
        message={
          <>
            ¿Eliminar <b>{productName}</b>? Se borran también sus tallas e
            imágenes. Los pedidos anteriores se conservan. No se puede
            deshacer.
          </>
        }
      />
    </DangerZone>
  );
}
