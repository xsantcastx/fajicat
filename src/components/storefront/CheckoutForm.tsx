"use client";

import { useEffect, useState } from "react";
import { useCart, cartTotal } from "@/lib/cart";
import { formatCOP } from "@/lib/format";
import { shippingFor } from "@/lib/shipping";
import { sendOrderEmail, sendCustomerEmail } from "@/lib/emailjs";
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  Field,
  Input,
  Spinner,
  Textarea,
} from "@/components/ui";

export function CheckoutForm() {
  const items = useCart((s) => s.items);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="py-12" />;

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-ink/60">Tu carrito está vacío.</p>
        <ButtonLink href="/productos" size="lg" className="mt-4">
          Ver productos
        </ButtonLink>
      </div>
    );
  }

  const subtotal = cartTotal(items);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const contact = {
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      city: String(fd.get("city") ?? ""),
      address: String(fd.get("address") ?? ""),
      notes: String(fd.get("notes") ?? ""),
    };
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
          contact,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error ?? "No se pudo iniciar el pago.");
        setLoading(false);
        return;
      }
      const summary =
        items
          .map(
            (i) =>
              `${i.quantity} × ${i.productName} (${i.size}) — ${formatCOP(
                i.unitPrice * i.quantity,
              )}`,
          )
          .join("\n") +
        `\nEnvío: ${shipping === 0 ? "Gratis" : formatCOP(shipping)}\nTotal: ${formatCOP(total)}`;
      await sendOrderEmail({
        customer: contact.name,
        phone: contact.phone,
        channel: "En línea",
        order: summary,
      });
      await sendCustomerEmail({
        to: contact.email,
        customer: contact.name,
        order: summary,
      });
      window.location.href = data.url;
    } catch {
      setError("No se pudo conectar. Inténtalo de nuevo.");
      setLoading(false);
    }
  }

  return (
    // pb-28 leaves room for the sticky bottom bar on phones
    <div className="grid gap-8 pb-28 sm:pb-0 md:grid-cols-[1fr_320px]">
      <form onSubmit={handleSubmit} className="min-w-0 space-y-4">
        <h2 className="text-lg font-bold text-ink">Datos de envío</h2>
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Nombre completo" htmlFor="name">
          <Input
            id="name"
            name="name"
            required
            autoComplete="name"
            placeholder="Nombre completo"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Celular" htmlFor="phone">
            <Input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              placeholder="Celular"
            />
          </Field>
          <Field label="Correo" htmlFor="email">
            <Input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="Correo"
            />
          </Field>
        </div>
        <Field label="Ciudad" htmlFor="city">
          <Input
            id="city"
            name="city"
            required
            autoComplete="address-level2"
            placeholder="Ciudad"
          />
        </Field>
        <Field label="Dirección" htmlFor="address">
          <Input
            id="address"
            name="address"
            required
            autoComplete="address-line1"
            placeholder="Dirección"
          />
        </Field>
        <Field label="Notas (opcional)" htmlFor="notes">
          <Textarea id="notes" name="notes" rows={3} placeholder="Notas (opcional)" />
        </Field>
        <p className="text-center text-sm text-ink/55">
          Serás redirigido a MercadoPago para completar el pago de forma segura.
        </p>

        {/* Sticky total + pay bar on phones; inline from sm: up */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/95 px-4 pt-3 pb-safe shadow-float backdrop-blur sm:static sm:z-auto sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none">
          <div className="mb-2 flex items-center justify-between text-base font-bold text-ink sm:hidden">
            <span>Total</span>
            <span>{formatCOP(total)}</span>
          </div>
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? (
              <>
                <Spinner />
                Redirigiendo…
              </>
            ) : (
              "Pagar con MercadoPago"
            )}
          </Button>
        </div>
      </form>

      <aside className="h-fit min-w-0">
        <Card>
          <h2 className="text-lg font-bold text-ink">Tu pedido</h2>
          <ul className="mt-4 space-y-3">
            {items.map((i) => (
              <li key={i.variantId} className="flex justify-between gap-3 text-sm">
                <span className="min-w-0 break-words text-ink/70">
                  {i.quantity} × {i.productName} ({i.size})
                </span>
                <span className="shrink-0 font-medium text-ink">
                  {formatCOP(i.unitPrice * i.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between text-ink/70">
              <span>Subtotal</span>
              <span>{formatCOP(subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink/70">
              <span>Envío</span>
              <span>{shipping === 0 ? "Gratis" : formatCOP(shipping)}</span>
            </div>
            <div className="flex justify-between pt-1 text-lg font-bold text-ink">
              <span>Total</span>
              <span>{formatCOP(total)}</span>
            </div>
          </div>
        </Card>
      </aside>
    </div>
  );
}
