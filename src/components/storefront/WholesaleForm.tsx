"use client";

import { useState } from "react";
import { Alert, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { WhatsAppIcon } from "@/components/brand/icons";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";

/** Wholesale lead form: composes a WhatsApp message (no account needed). */
export function WholesaleForm() {
  const [f, setF] = useState({ clinic: "", contact: "", city: "", volume: "", notes: "" });
  const [status, setStatus] = useState<"idle" | "sent" | "blocked">("idle");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const text = [
    "¡Hola Fajicat! Quiero información de precios para veterinarias.",
    f.clinic && `Clínica: ${f.clinic}`,
    f.contact && `Contacto: ${f.contact}`,
    f.city && `Ciudad: ${f.city}`,
    f.volume && `Fajas al mes (aprox.): ${f.volume}`,
    f.notes && `Comentarios: ${f.notes}`,
  ]
    .filter(Boolean)
    .join("\n");

  const href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        // "noopener" makes window.open return null even on success, so keep
        // the reference and sever the opener by hand to detect a blocked popup.
        const w = window.open(href, "_blank");
        if (w) {
          w.opener = null;
          setStatus("sent");
        } else {
          setStatus("blocked");
        }
      }}
    >
      <Field label="Nombre de la clínica" htmlFor="ws-clinic">
        <Input id="ws-clinic" required value={f.clinic} onChange={set("clinic")} autoComplete="organization" />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Tu nombre" htmlFor="ws-contact">
          <Input id="ws-contact" value={f.contact} onChange={set("contact")} autoComplete="name" />
        </Field>
        <Field label="Ciudad" htmlFor="ws-city">
          <Input id="ws-city" required value={f.city} onChange={set("city")} autoComplete="address-level2" />
        </Field>
      </div>
      <Field label="¿Cuántas fajas usan al mes?" htmlFor="ws-volume">
        <Select id="ws-volume" value={f.volume} onChange={set("volume")}>
          <option value="">Prefiero no decir</option>
          <option>Menos de 10</option>
          <option>10 – 30</option>
          <option>30 – 60</option>
          <option>Más de 60</option>
        </Select>
      </Field>
      <Field label="Comentarios (opcional)" htmlFor="ws-notes">
        <Textarea id="ws-notes" rows={3} value={f.notes} onChange={set("notes")} placeholder="Tallas que más usan, si atienden perros, gatos o ambos…" />
      </Field>
      <Button type="submit" variant="success" size="lg" block className="w-full">
        <WhatsAppIcon className="h-5 w-5" /> Pedir precios por WhatsApp
      </Button>
      <div aria-live="polite">
        {status === "sent" && (
          <Alert tone="success">
            Listo, se abrió WhatsApp con tu mensaje. Solo falta enviarlo. ¿No se abrió?{" "}
            <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center font-semibold underline underline-offset-2">
              Abrir WhatsApp
            </a>
          </Alert>
        )}
        {status === "blocked" && (
          <Alert tone="error">
            Tu navegador bloqueó la ventana de WhatsApp.{" "}
            <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center font-semibold underline underline-offset-2">
              Toca aquí para abrirlo
            </a>
          </Alert>
        )}
      </div>
    </form>
  );
}
