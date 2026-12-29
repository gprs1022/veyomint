"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { formatMinorCurrency } from "@/lib/format-currency";

export interface CartItem {
  id: string;
  slug: string;
  sku: string;
  title: string;
  priceMinor: number;
  compareAtMinor?: number | null;
  currency: string;
  formatLabel: string;
  thumbnailUrl: string;
}

interface StoreCartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  subtotalMinor: number;
}

const STORAGE_KEY = "veyomint-store-cart-v1";
const StoreCartContext = createContext<StoreCartContextValue | null>(null);

export function StoreCartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  function addItem(item: CartItem) {
    setItems((prev) => {
      if (prev.some((x) => x.id === item.id)) return prev;
      return [...prev, item];
    });
    setToast(`Added "${item.title}" to cart`);
    setIsOpen(true);
    setTimeout(() => setToast(null), 2600);
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((x) => x.id !== id));
  }

  function clearCart() {
    setItems([]);
  }

  const subtotalMinor = items.reduce((sum, item) => sum + item.priceMinor, 0);
  const showCartFab = items.length > 0 && !isOpen;

  return (
    <StoreCartContext.Provider
      value={{
        items,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        removeItem,
        clearCart,
        subtotalMinor,
      }}
    >
      {children}

      {showCartFab && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`Open cart (${items.length} ${items.length === 1 ? "item" : "items"})`}
          className="store-cart-fab fixed right-5 bottom-5 z-40 inline-flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-[var(--border-creative)] bg-[var(--bg-surface)] text-[var(--accent-creative-ink)] shadow-xl transition hover:bg-[var(--bg-surface-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        >
          <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent-creative)] px-1 text-[10px] font-bold text-[var(--text-inverse)]">
            {items.length}
          </span>
        </button>
      )}

      {toast && (
        <div
          role="status"
          className={`fixed right-5 z-50 rounded-xl border border-[var(--border-creative)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-creative-ink)] shadow-xl ${
            showCartFab ? "bottom-24" : "bottom-5"
          }`}
        >
          {toast}
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                <h2 className="text-base font-bold">Your Cart ({items.length})</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close cart drawer"
                className="cursor-pointer rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-[var(--text-muted)]">Your cart is empty.</p>
                  <Link
                    href="/store/shop"
                    onClick={() => setIsOpen(false)}
                    className="mt-4 inline-flex cursor-pointer rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]"
                  >
                    Browse Digital Assets
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{item.title}</p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {item.sku} • {item.formatLabel}
                        </p>
                        <p className="mt-1 font-[var(--font-jetbrains-mono)] text-xs font-bold text-[var(--accent-creative-ink)]">
                          {formatMinorCurrency(item.priceMinor, item.currency)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="cursor-pointer rounded p-1 text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[var(--border-subtle)] p-5">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span>Subtotal</span>
                  <span className="font-[var(--font-jetbrains-mono)]">
                    {formatMinorCurrency(subtotalMinor, "INR")}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Apply coupons on checkout. Instant download + license key after payment.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Link
                    href="/store/cart"
                    onClick={() => setIsOpen(false)}
                    className="flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-medium)] text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
                  >
                    View Cart
                  </Link>
                  <Link
                    href="/store/checkout"
                    onClick={() => setIsOpen(false)}
                    className="flex h-10 cursor-pointer items-center justify-center rounded-lg bg-[var(--accent-creative)] text-xs font-semibold text-[var(--text-inverse)] hover:opacity-90"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </StoreCartContext.Provider>
  );
}

export function useStoreCart() {
  const ctx = useContext(StoreCartContext);
  if (!ctx) throw new Error("useStoreCart must be used within StoreCartProvider");
  return ctx;
}
