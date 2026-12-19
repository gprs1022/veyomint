"use client";

import React from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { useStoreCart } from "@/components/store/StoreCartProvider";

export default function StoreCartPage() {
  const { items, removeItem, subtotalMinor } = useStoreCart();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex items-center gap-3 text-xs font-semibold">
        <span className="rounded-full bg-[var(--accent-creative-bg)] px-3 py-1 text-[var(--accent-creative-ink)]">1. Cart</span>
        <span className="text-[var(--text-muted)]">→ 2. Checkout → 3. Download</span>
      </div>
      <h1 className="text-3xl font-bold">Your Cart</h1>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-sm text-[var(--text-muted)]">Your cart is empty.</p>
          <Link href="/store/shop" className="mt-4 inline-flex rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)]">
            Browse Digital Assets
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div>
                <p className="font-bold">{item.title}</p>
                <p className="text-xs text-[var(--text-muted)]">{item.sku} • {item.formatLabel}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-[var(--font-jetbrains-mono)] font-bold">
                  {formatMinorCurrency(item.priceMinor, item.currency)}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.title}`}
                  className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-muted)] hover:border-red-500/40 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-6">
            <div>
              <p className="text-xs text-[var(--text-muted)]">Subtotal</p>
              <p className="font-[var(--font-jetbrains-mono)] text-2xl font-bold">
                {formatMinorCurrency(subtotalMinor, "INR")}
              </p>
            </div>
            <Link href="/store/checkout" className="rounded-lg bg-[var(--accent-creative)] px-6 py-3 text-sm font-semibold text-[var(--text-inverse)]">
              Proceed to Checkout →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
