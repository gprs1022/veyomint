"use client";

import React from "react";
import { ShoppingBag } from "lucide-react";
import { type CartItem, useStoreCart } from "@/components/store/StoreCartProvider";

export function AddToCartButton({ asset }: { asset: CartItem }) {
  const { addItem, items, openCart } = useStoreCart();
  const inCart = items.some((i) => i.id === asset.id);

  return (
    <button
      type="button"
      onClick={() => (inCart ? openCart() : addItem(asset))}
      className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:cursor-not-allowed"
    >
      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
      {inCart ? "Open Cart" : "Add to Cart"}
    </button>
  );
}
