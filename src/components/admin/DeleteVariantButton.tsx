"use client";

import { useState } from "react";
import { deleteVariant } from "@/app/admin/actions";
import { Alert, Button } from "@/components/ui";
import { SubmitButton } from "./SubmitButton";

/** Separate form (never next to Guardar) with an explicit confirm step. */
export function DeleteVariantButton({
  variantId,
  productId,
  size,
}: {
  variantId: string;
  productId: string;
  size: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <Button variant="ghost" size="sm" block onClick={() => setConfirming(true)}>
        Eliminar talla {size}
      </Button>
    );
  }

  return (
    <form action={deleteVariant}>
      <input type="hidden" name="id" value={variantId} />
      <input type="hidden" name="product_id" value={productId} />
      <Alert tone="error">
        ¿Eliminar la talla <b>{size}</b>? No se puede deshacer.
      </Alert>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:flex">
        <SubmitButton variant="danger" size="md" pendingText="Eliminando…">
          Sí, eliminar
        </SubmitButton>
        <Button variant="secondary" size="md" block onClick={() => setConfirming(false)}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
