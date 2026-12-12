import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isMercadoPagoConfigured } from "@/lib/payments";
import { CartView } from "@/components/storefront/CartView";
import { getProducts } from "@/lib/catalog";

export const metadata = { title: "Tu carrito | Fajicat", robots: { index: false, follow: true } };

export default async function CarritoPage() {
  // Decided on the server (same rule as /checkout), not a NEXT_PUBLIC key.
  const onlineEnabled = isSupabaseConfigured() && isMercadoPagoConfigured();
  const products = await getProducts().catch(() => []);
  return <CartView onlineEnabled={onlineEnabled} suggestions={products} />;
}
