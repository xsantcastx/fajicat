"use client";

import { useState } from "react";
import { setUserRole } from "@/app/admin/usuarios/actions";
import { Button } from "@/components/ui";
import { SubmitButton } from "./SubmitButton";

/** Grant or remove admin, with a confirm step: one stray tap shouldn't hand over the shop. */
export function RoleButton({
  userId,
  who,
  makeAdmin,
}: {
  userId: string;
  who: string;
  makeAdmin: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const label = makeAdmin ? "Hacer admin" : "Quitar admin";

  if (!confirming) {
    return (
      <Button
        variant={makeAdmin ? "secondary" : "ghost"}
        size="sm"
        className="w-full sm:w-auto"
        onClick={() => setConfirming(true)}
      >
        {label}
      </Button>
    );
  }

  return (
    <form action={setUserRole} className="flex w-full flex-col gap-2 sm:w-auto sm:items-end">
      <input type="hidden" name="id" value={userId} />
      <input type="hidden" name="role" value={makeAdmin ? "admin" : "customer"} />
      <p className="text-sm text-ink/70">
        {makeAdmin
          ? `¿Dar acceso total al panel a ${who}?`
          : `¿Quitarle el acceso al panel a ${who}?`}
      </p>
      <div className="flex gap-2">
        <SubmitButton
          size="sm"
          variant={makeAdmin ? "primary" : "danger"}
          pendingText="Guardando…"
          className="flex-1 sm:flex-none"
        >
          {makeAdmin ? "Sí, hacer admin" : "Sí, quitar"}
        </SubmitButton>
        <Button variant="secondary" size="sm" className="flex-1 sm:flex-none" onClick={() => setConfirming(false)}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
