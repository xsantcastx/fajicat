"use client";

import { useEffect, useRef, useState } from "react";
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
  StickyBar,
  Textarea,
  useHydrated,
} from "@/components/ui";
import { Collapse } from "@/components/motion";
import { TrustBlock } from "./TrustBlock";

type FieldName = "name" | "phone" | "email" | "city" | "address";
type FieldErrors = Partial<Record<FieldName, string>>;

const ORDER: FieldName[] = ["name", "phone", "email", "city", "address"];

// Client-side check so people see what to fix next to the field; the API
// still validates everything.
function validate(fd: FormData): FieldErrors {
  const v = (k: FieldName) => String(fd.get(k) ?? "").trim();
  const errors: FieldErrors = {};
  if (!v("name")) errors.name = "Escribe tu nombre completo.";
  if (v("phone").replace(/\D/g, "").length < 7) errors.phone = "Escribe un número de celular válido.";
  if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email")))
    errors.email = "Revisa el correo (ejemplo: nombre@correo.com).";
  if (!v("city")) errors.city = "Escribe tu ciudad.";
  if (!v("address")) errors.address = "Escribe la dirección de entrega.";
  return errors;
}

/** Error line under a field: opens softly, tied to the input by id. */
function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <Collapse open={Boolean(message)}>
      <p id={id} className="pt-1.5 text-sm text-red-600">
        {message}
      </p>
    </Collapse>
  );
}

export function CheckoutForm() {
  const items = useCart((s) => s.items);
  const applyPrices = useCart((s) => s.applyPrices);
  const applyStock = useCart((s) => s.applyStock);
  const mounted = useHydrated();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const formRef = useRef<HTMLFormElement>(null);

  const errorRef = useRef<HTMLDivElement>(null);

  // Bring the error into view + focus it for screen readers.
  useEffect(() => {
    if (!error) return;
    errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    errorRef.current?.focus({ preventScroll: true });
  }, [error]);

  // Coming back (bfcache) from MercadoPago: the page is restored with loading=true.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setLoading(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  if (!mounted) {
    return (
      <div aria-busy="true" className="grid animate-pulse gap-4 py-4">
        <div className="h-8 w-48 rounded-lg bg-ink/10" />
        <div className="h-12 rounded-xl bg-ink/5" />
        <div className="h-12 rounded-xl bg-ink/5" />
        <div className="h-12 rounded-xl bg-ink/5" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="animate-fade-up py-16 text-center">
        {error && (
          <Alert tone="error" className="mx-auto mb-6 max-w-md text-left">
            {error}
          </Alert>
        )}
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
    if (loading) return; // Enter pressed twice: one payment only.
    const fd = new FormData(e.currentTarget);
    const invalid = validate(fd);
    setFieldErrors(invalid);
    const firstInvalid = ORDER.find((k) => invalid[k]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#${firstInvalid}`)?.focus();
      return;
    }
    setLoading(true);
    setError(null);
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
          expectedTotal: total,
        }),
      });
      const data = await res.json();
      if (res.status === 409 && Array.isArray(data.prices)) {
        const prices: Record<string, number> = {};
        for (const p of data.prices as { variantId: string; unitPrice: number }[]) {
          prices[p.variantId] = Number(p.unitPrice);
        }
        applyPrices(prices);
        setError("El precio cambió, revisa tu pedido");
        setLoading(false);
        return;
      }
      if (res.status === 409 && Array.isArray(data.stock)) {
        const stock: Record<string, number> = {};
        for (const s of data.stock as { variantId: string; available: number }[]) {
          stock[s.variantId] = Number(s.available);
        }
        applyStock(stock);
        setError(data.message ?? "Cambió la disponibilidad, revisa tu pedido.");
        setLoading(false);
        return;
      }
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
      // Don't let EmailJS delay (or block) the redirect to MercadoPago.
      const emails = Promise.allSettled([
        sendOrderEmail({
          customer: contact.name,
          phone: contact.phone,
          channel: "En línea",
          order: summary,
        }),
        sendCustomerEmail({
          to: contact.email,
          customer: contact.name,
          order: summary,
        }),
      ]);
      await Promise.race([emails, new Promise((r) => setTimeout(r, 1500))]);
      window.location.assign(data.url);
    } catch {
      setError("No se pudo conectar. Inténtalo de nuevo.");
      setLoading(false);
    }
  }

  // Clear a field's error as soon as the person edits it.
  function clearFieldError(e: React.FormEvent<HTMLFormElement>) {
    const name = (e.target as HTMLInputElement).name as FieldName;
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  // aria wiring shared by every validated input.
  const a11y = (k: FieldName) => ({
    "aria-invalid": fieldErrors[k] ? true : undefined,
    "aria-describedby": fieldErrors[k] ? `${k}-error` : undefined,
  });

  const shippingText = shipping === 0 ? "Gratis" : formatCOP(shipping);
  const units = items.reduce((n, i) => n + i.quantity, 0);

  return (
    // pb-28 leaves room for the sticky bottom bar on phones
    <div className="grid gap-6 pb-28 sm:pb-0 md:grid-cols-[1fr_320px] md:gap-8">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        onInput={clearFieldError}
        noValidate
        aria-busy={loading}
        className="min-w-0 space-y-4"
      >
        <h2 className="text-lg font-bold text-ink">Datos de envío</h2>
        {error && (
          <div ref={errorRef} tabIndex={-1} className="rounded-xl outline-none">
            <Alert tone="error">{error}</Alert>
          </div>
        )}
        <Field label="Nombre completo" htmlFor="name">
          <Input
            id="name"
            name="name"
            required
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            placeholder="Nombre y apellido"
            {...a11y("name")}
          />
          <FieldError id="name-error" message={fieldErrors.name} />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Celular" htmlFor="phone">
            <Input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              enterKeyHint="next"
              required
              placeholder="300 123 4567"
              {...a11y("phone")}
            />
            <FieldError id="phone-error" message={fieldErrors.phone} />
          </Field>
          <Field label="Correo (opcional)" htmlFor="email">
            <Input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="nombre@correo.com"
              {...a11y("email")}
            />
            <FieldError id="email-error" message={fieldErrors.email} />
          </Field>
        </div>
        <Field label="Ciudad" htmlFor="city">
          <Input
            id="city"
            name="city"
            required
            autoComplete="address-level2"
            autoCapitalize="words"
            enterKeyHint="next"
            placeholder="Ciudad"
            {...a11y("city")}
          />
          <FieldError id="city-error" message={fieldErrors.city} />
        </Field>
        <Field label="Dirección" htmlFor="address">
          <Input
            id="address"
            name="address"
            required
            autoComplete="street-address"
            enterKeyHint="next"
            placeholder="Calle, número, apto / barrio"
            {...a11y("address")}
          />
          <FieldError id="address-error" message={fieldErrors.address} />
        </Field>
        <Field label="Notas (opcional)" htmlFor="notes">
          <Textarea
            id="notes"
            name="notes"
            rows={3}
            placeholder="Indicaciones para la entrega, horario…"
          />
        </Field>
        <TrustBlock />
        <p className="text-center text-sm text-ink/55">
          Serás redirigido a MercadoPago para completar el pago.
        </p>

        {/* Sticky total + pay bar on phones; inline from sm: up */}
        <StickyBar label="Total" value={formatCOP(total)}>
          <Button
            type="submit"
            size="lg"
            className="shrink-0 sm:w-full"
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
        </StickyBar>
        <p aria-live="polite" className="sr-only">
          {loading ? "Redirigiendo a MercadoPago…" : ""}
        </p>
      </form>

      {/* Summary first on phones so people see what they're paying for. */}
      <aside aria-label="Resumen del pedido" className="-order-1 h-fit min-w-0 md:sticky md:top-24 md:order-none">
        <Card>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold text-ink">Tu pedido</h2>
            <span className="text-sm text-ink/55">
              {units} {units === 1 ? "producto" : "productos"}
            </span>
          </div>
          <ul className="mt-4 divide-y divide-ink/5">
            {items.map((i) => (
              <li key={i.variantId} className="flex justify-between gap-3 py-2 text-sm first:pt-0">
                <span className="min-w-0 break-words text-ink/70">
                  <span className="font-semibold text-ink">{i.quantity} ×</span> {i.productName}{" "}
                  <span className="text-ink/55">· talla {i.size}</span>
                </span>
                <span className="shrink-0 font-medium tabular-nums text-ink">
                  {formatCOP(i.unitPrice * i.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t border-ink/10 pt-3 text-sm">
            <div className="flex justify-between text-ink/70">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatCOP(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-ink/70">
              <dt>Envío</dt>
              <dd className={shipping === 0 ? "font-semibold text-brand-green-dark" : "tabular-nums"}>
                {shippingText}
              </dd>
            </div>
            <div className="flex justify-between pt-1 text-lg font-bold text-ink">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatCOP(total)}</dd>
            </div>
          </dl>
          <ButtonLink href="/carrito" variant="ghost" size="sm" className="mt-3 -ml-2">
            Editar carrito
          </ButtonLink>
        </Card>
      </aside>
    </div>
  );
}
