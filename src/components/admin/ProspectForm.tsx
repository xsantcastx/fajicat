"use client";

import { useActionState } from "react";
import { createProspectAction } from "@/app/admin/prospectos/actions";
import { Alert, Field, Input, Select, Textarea } from "@/components/ui";
import { KIND_LABEL, PROSPECT_KINDS, type ProspectFormState } from "@/lib/prospects";
import { SubmitButton } from "./SubmitButton";

const EMPTY: ProspectFormState = { error: null, values: {} };

/** "Nuevo prospecto". A failed save comes back with what was typed. */
export function ProspectForm() {
  const [state, action] = useActionState(createProspectAction, EMPTY);
  const v = state.values;

  return (
    <form action={action} className="space-y-4">
      {state.error && <Alert tone="error">{state.error}</Alert>}
      <Field label="Nombre del negocio" htmlFor="name">
        <Input id="name" name="name" defaultValue={v.name} required maxLength={120} placeholder="Ej. Clínica Veterinaria Sevilla" />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Tipo" htmlFor="kind">
          <Select key={v.kind} id="kind" name="kind" defaultValue={v.kind ?? "clinica"}>
            {PROSPECT_KINDS.map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Municipio" htmlFor="city">
          <Input id="city" name="city" defaultValue={v.city} maxLength={80} placeholder="Ej. Envigado" />
        </Field>
      </div>
      <Field
        label="WhatsApp"
        htmlFor="whatsapp"
        hint="Celular de 10 dígitos. Solo números que el negocio publica."
      >
        <Input
          id="whatsapp"
          name="whatsapp"
          defaultValue={v.whatsapp}
          type="tel"
          inputMode="tel"
          required
          placeholder="300 123 4567"
        />
      </Field>
      <Field label="Página donde aparece el número" htmlFor="source_url">
        <Input id="source_url" name="source_url" defaultValue={v.source_url} type="url" maxLength={300} placeholder="https://…" />
      </Field>
      <Field
        label="Dato para personalizar (opcional)"
        htmlFor="personal_line"
        hint="Algo que viste en su página. El mensaje dirá: «Vi en su página que…» seguido de este texto."
      >
        <Input
          id="personal_line"
          name="personal_line"
          defaultValue={v.personal_line}
          maxLength={200}
          placeholder="atienden las 24 horas y tienen hospitalización"
        />
      </Field>
      <Field label="Notas" htmlFor="notes">
        <Textarea id="notes" name="notes" defaultValue={v.notes} rows={3} maxLength={1000} placeholder="Notas (opcional)" />
      </Field>
      <SubmitButton pendingText="Guardando…">Guardar prospecto</SubmitButton>
    </form>
  );
}
