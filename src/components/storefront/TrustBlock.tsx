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
  const rows = [
    { Icon: TruckIcon, text: `${shipping} · llega en 2 a 6 días hábiles` },
    { Icon: SwapIcon, text: "Cambio de talla dentro de 5 días hábiles tras la entrega" },
    { Icon: LockIcon, text: "Pago seguro con MercadoPago (tarjeta / PSE)" },
  ];
  return (
    <ul
      className={cn(
        "divide-y divide-ink/5 rounded-2xl bg-white px-4 py-1 text-sm text-ink/70 shadow-card",
        className,
      )}
    >
      {rows.map(({ Icon, text }) => (
        <li key={text} className="flex items-center gap-3 py-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-orange/10 text-brand-orange">
            <Icon className="h-5 w-5" />
          </span>
          <span className="min-w-0 leading-snug">{text}</span>
        </li>
      ))}
    </ul>
  );
}
