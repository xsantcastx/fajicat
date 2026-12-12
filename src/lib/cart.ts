import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  variantId: string;
  productSlug: string;
  productName: string;
  size: string;
  unitPrice: number;
  quantity: number;
  /** Units in stock when the item was added or last checked (missing on older carts). */
  maxQty?: number;
};

/** The most of one size a single order can hold, whatever the stock. */
export const MAX_QTY = 20;

/** Carts set aside while a payment is pending can be brought back for this long. */
const PARKED_TTL_MS = 3 * 24 * 60 * 60 * 1000;

/** How many of this item the cart may hold: stock if known, never above MAX_QTY. */
export function maxFor(item: Pick<CartItem, "maxQty">): number {
  return Math.max(1, Math.min(MAX_QTY, item.maxQty ?? MAX_QTY));
}

type CartState = {
  items: CartItem[];
  add: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  remove: (variantId: string) => void;
  setQty: (variantId: string, qty: number) => void;
  /** Overwrite unit prices from the server's fresh per-variant prices. */
  applyPrices: (prices: Record<string, number>) => void;
  /** Fit the cart to the server's fresh stock: lower quantities, drop sold-out lines. */
  applyStock: (stock: Record<string, number>) => void;
  clear: () => void;
  /** Cart set aside while a payment is pending, so a failed payment doesn't lose it. */
  parked: { items: CartItem[]; at: number; orderId?: string } | null;
  /** Empty the cart but keep it restorable (payment pending on `orderId`). */
  park: (orderId?: string) => void;
  restoreParked: () => void;
  dropParked: () => void;
};

/** The parked cart, or null once it is too old to be worth offering back. */
export function liveParked(
  parked: CartState["parked"],
  now: number,
): CartItem[] | null {
  if (!parked || parked.items.length === 0) return null;
  return now - parked.at < PARKED_TTL_MS ? parked.items : null;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item, qty = 1) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.variantId === item.variantId,
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId
                  ? {
                      ...i,
                      ...item,
                      quantity: Math.min(maxFor(item), i.quantity + qty),
                    }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { ...item, quantity: Math.min(maxFor(item), Math.max(1, qty)) },
            ],
          };
        }),
      remove: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),
      setQty: (variantId, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.variantId !== variantId)
              : state.items.map((i) =>
                  i.variantId === variantId
                    ? { ...i, quantity: Math.min(maxFor(i), qty) }
                    : i,
                ),
        })),
      applyPrices: (prices) =>
        set((state) => ({
          items: state.items.map((i) =>
            prices[i.variantId] != null
              ? { ...i, unitPrice: prices[i.variantId] }
              : i,
          ),
        })),
      applyStock: (stock) =>
        set((state) => ({
          items: state.items.flatMap((i) => {
            const available = stock[i.variantId];
            if (available == null) return [i];
            if (available <= 0) return [];
            const next = { ...i, maxQty: available };
            return [{ ...next, quantity: Math.min(maxFor(next), i.quantity) }];
          }),
        })),
      clear: () => set({ items: [] }),
      parked: null,
      park: (orderId) =>
        set((state) =>
          state.items.length === 0
            ? state
            : { items: [], parked: { items: state.items, at: Date.now(), orderId } },
        ),
      restoreParked: () =>
        set((state) =>
          state.parked ? { items: state.parked.items, parked: null } : state,
        ),
      dropParked: () => set({ parked: null }),
    }),
    { name: "fajicat-cart" },
  ),
);

export function cartCount(items: CartItem[]): number {
  return items.reduce((n, i) => n + i.quantity, 0);
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
}
