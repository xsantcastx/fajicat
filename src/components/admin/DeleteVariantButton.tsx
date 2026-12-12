"use client";

import { deleteVariant } from "@/app/admin/actions";
import { DeleteConfirm } from "./DeleteConfirm";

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
  return (
    <DeleteConfirm
      compact
      triggerVariant="ghost"
      triggerSize="sm"
      action={deleteVariant}
      fields={{ id: variantId, product_id: productId }}
      triggerLabel={<>Eliminar talla {size}</>}
      message={
        <>
          ¿Eliminar la talla <b>{size}</b>? No se puede deshacer.
        </>
      }
    />
  );
}
