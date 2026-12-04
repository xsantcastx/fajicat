import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isMercadoPagoConfigured } from "@/lib/payments";
import { CartView } from "@/components/storefront/CartView";

export const metadata = { title: "Tu carrito | Fajicat", robots: { index: false, follow: true } };

export default function CarritoPage() {
  // Decided on the server (same rule as /checkout), not a NEXT_PUBLIC key.
  const onlineEnabled = isSupabaseConfigured() && isMercadoPagoConfigured();
  return <CartView onlineEnabled={onlineEnabled} />;
}
