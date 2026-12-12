"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart";

/**
 * Empties the cart when a payment page opens.
 * - "clear": the payment went through, the cart is done with.
 * - "park": the payment is still pending, so the cart is set aside and can be
 *   brought back from the cart page if the payment ends up failing.
 */
export function ClearCartOnMount({
  mode = "clear",
  orderId,
}: {
  mode?: "clear" | "park";
  /** The order whose payment is pending; lets the cart page see when it gets paid. */
  orderId?: string;
}) {
  useEffect(() => {
    const cart = useCart.getState();
    if (mode === "park") {
      cart.park(orderId);
    } else {
      cart.clear();
      cart.dropParked();
    }
  }, [mode, orderId]);
  return null;
}
