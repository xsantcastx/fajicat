"use client";

import { useState } from "react";
import { deleteProduct } from "@/app/admin/actions";
import { Alert, Button, DangerZone } from "@/components/ui";
import { SubmitButton } from "./SubmitButton";

export function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const [confirming, setConfirming] = useState(false);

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
      {!confirming ? (
        <Button variant="danger" size="lg" block onClick={() => setConfirming(true)}>
          Eliminar producto
        </Button>
      ) : (
        <form action={deleteProduct}>
          <input type="hidden" name="id" value={productId} />
          <Alert tone="error">
            ¿Eliminar <b>{productName}</b>? Se borran también sus tallas e
            imágenes. Los pedidos anteriores se conservan. No se puede
            deshacer.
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
      )}
    </DangerZone>
  );
}
