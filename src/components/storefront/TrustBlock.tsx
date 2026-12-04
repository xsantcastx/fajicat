import { formatCOP } from "@/lib/format";
import { FREE_SHIPPING_OVER, SHIPPING_FEE } from "@/lib/shipping";
import { cn } from "@/components/ui";
import { LockIcon, SwapIcon, TruckIcon } from "@/components/brand/icons";

// Wording mirrors /legal/envios-devoluciones (2–6 días hábiles, cambio de talla 5 días hábiles).
export function TrustBlock({ className }: { className?: string }) {
  const shipping =
    FREE_SHIPPING_OVER > 0
      ? `Envío ${formatCOP(SHIPPING_FEE)} · gratis desde ${formatCOP(FREE_SHIPPING_OVER)}`
      : `Envío a todo Colombia: ${formatCOP(SHIPPING_FEE)}`;
  return (
    <ul className={cn("space-y-2.5 rounded-2xl bg-white p-4 text-sm text-ink/70 shadow-card", className)}>
      <li className="flex items-start gap-3">
        <TruckIcon className="h-5 w-5 shrink-0 text-brand-orange" />
        <span>{shipping} · llega en 2 a 6 días hábiles</span>
      </li>
      <li className="flex items-start gap-3">
        <SwapIcon className="h-5 w-5 shrink-0 text-brand-orange" />
        <span>Cambio de talla dentro de 5 días hábiles tras la entrega</span>
      </li>
      <li className="flex items-start gap-3">
        <LockIcon className="h-5 w-5 shrink-0 text-brand-orange" />
        <span>Pago seguro con MercadoPago (tarjeta / PSE)</span>
      </li>
    </ul>
  );
}
