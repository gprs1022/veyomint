"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldCheck, Tag, X } from "lucide-react";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { useStoreCart } from "@/components/store/StoreCartProvider";
import { pollPaymentOrderStatus } from "@/lib/payment-status-poll";

type RazorpayCheckoutInstance = {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (response: { error?: { description?: string; reason?: string } }) => void,
  ) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckoutInstance;
  }
}

function loadRazorpay(): Promise<boolean> {
  if (typeof window !== "undefined" && window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const INPUT_CLASS =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none";

export function StoreCheckoutClient({
  initialUser,
  paymentMode = "unconfigured",
  gatewayConfigured = false,
}: {
  initialUser: { name: string; email: string };
  paymentMode?: "test" | "live" | "unconfigured";
  gatewayConfigured?: boolean;
}) {
  const { items, subtotalMinor, clearCart } = useStoreCart();
  const idempotencyKey = useMemo(
    () => (typeof crypto !== "undefined" && crypto.randomUUID ? `vst_${crypto.randomUUID()}` : `vst_${Date.now()}`),
    [],
  );

  const nameParts = initialUser.name.trim().split(/\s+/);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountMinor: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [form, setForm] = useState({
    buyerFirstName: nameParts[0] ?? "",
    buyerLastName: nameParts.slice(1).join(" "),
    buyerEmail: initialUser.email,
    buyerPhone: "",
    buyerState: "",
    orderNotes: "",
    acceptTerms: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState<{
    orderNumber: string;
    licenses: Array<{ id: string; licenseCode: string; maxDownloads: number }>;
  } | null>(null);

  const discountMinor = appliedCoupon?.discountMinor ?? 0;
  const totalMinor = Math.max(0, subtotalMinor - discountMinor);

  async function applyCoupon() {
    setCouponMsg(null);
    setError(null);
    try {
      const res = await fetch("/api/store/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput,
          subtotalMinor,
          existingCouponCode: appliedCoupon?.code ?? null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setCouponMsg({ text: json?.error?.message ?? "Invalid coupon code.", isError: true });
        return;
      }
      setAppliedCoupon({ code: json.data.code, discountMinor: json.data.discountMinor });
      setCouponMsg({
        text: `Applied ${json.data.code} (-${formatMinorCurrency(json.data.discountMinor, "INR")})`,
        isError: false,
      });
    } catch {
      setCouponMsg({ text: "Unable to validate coupon right now.", isError: true });
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/store/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetIds: items.map((i) => i.id),
          idempotencyKey,
          couponCode: appliedCoupon?.code ?? null,
          ...form,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        const detail = Array.isArray(json?.error?.details)
          ? json.error.details.map((d: { message?: string }) => d.message).filter(Boolean).join(" ")
          : "";
        setError(detail || json?.error?.message || "Unable to start checkout.");
        setBusy(false);
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded || !window.Razorpay) {
        setError("Payment gateway script failed to load.");
        setBusy(false);
        return;
      }

      const order = json.data as {
        orderId: string;
        orderNumber: string;
        providerOrderId: string;
        publicKeyId: string;
        amountMinor: number;
        currency: string;
      };

      if (!order.publicKeyId?.trim() || !order.providerOrderId?.trim()) {
        setError("Payment gateway returned an incomplete order. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.");
        setBusy(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: order.publicKeyId,
        amount: order.amountMinor,
        currency: order.currency,
        name: "Veyomint Creative Store",
        description: `Order ${order.orderNumber}`,
        order_id: order.providerOrderId,
        prefill: {
          name: `${form.buyerFirstName} ${form.buyerLastName}`.trim(),
          email: form.buyerEmail,
          contact: form.buyerPhone,
        },
        theme: { color: "#00E575" },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (result: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/store/checkout/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: order.orderId,
              providerOrderId: result.razorpay_order_id,
              providerPaymentId: result.razorpay_payment_id,
              signature: result.razorpay_signature,
            }),
          });
          const verifyJson = await verifyRes.json();
          if (!verifyRes.ok || !verifyJson.ok) {
            setError("Payment verify ho raha hai…");
            const polled = await pollPaymentOrderStatus({
              orderId: order.orderId,
              scope: "store",
            });
            if (polled.paid) {
              const retryRes = await fetch("/api/store/checkout/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderId: order.orderId,
                  providerOrderId: result.razorpay_order_id,
                  providerPaymentId: result.razorpay_payment_id,
                  signature: result.razorpay_signature,
                }),
              });
              const retryJson = await retryRes.json();
              if (retryRes.ok && retryJson.ok) {
                clearCart();
                setCompleted(retryJson.data);
                setBusy(false);
                return;
              }
            }
            setError(verifyJson?.error?.message ?? "Payment verification failed.");
            setBusy(false);
            return;
          }
          clearCart();
          setCompleted(verifyJson.data);
          setBusy(false);
        },
      });
      rzp.on("payment.failed", (response) => {
        setError(
          response.error?.description ??
            response.error?.reason ??
            "Payment failed at the gateway. Please try again.",
        );
        setBusy(false);
      });
      rzp.open();
    } catch {
      setError("Network error during checkout.");
      setBusy(false);
    }
  }

  if (completed) {
    return (
      <div className="rounded-2xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] p-6 sm:p-8">
        <div className="flex items-center gap-2 text-[var(--accent-creative-ink)]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          <h2 className="text-2xl font-bold">Order Confirmed!</h2>
        </div>
        <p className="mt-2 text-sm text-[var(--text-primary)]">
          Order <strong>{completed.orderNumber}</strong> is paid. Save your commercial license key(s) below:
        </p>
        <div className="mt-5 space-y-2.5">
          {completed.licenses.map((lic) => (
            <div
              key={lic.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-creative)] bg-[var(--bg-surface)] px-4 py-3 text-sm"
            >
              <span className="font-[var(--font-jetbrains-mono)] font-bold text-[var(--accent-tech-ink)]">
                {lic.licenseCode}
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                Max {lic.maxDownloads} downloads
              </span>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/store/account" className="rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)]">
            Go to My Downloads
          </Link>
          <Link href="/store/verify-license" className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold">
            Verify License
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
        <p className="text-sm text-[var(--text-muted)]">Your cart is empty.</p>
        <Link href="/store/shop" className="mt-4 inline-flex rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)]">
          Browse Store Catalog
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleCheckout} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
        <h2 className="text-lg font-bold">Digital Billing Details</h2>
        {paymentMode === "test" && gatewayConfigured && (
          <div
            role="status"
            className="rounded-lg border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] px-4 py-2.5 text-xs font-medium text-[var(--accent-tech-ink)]"
          >
            Razorpay Test Mode active (<code className="font-mono">rzp_test_*</code>) — use test UPI/card credentials only.
          </div>
        )}
        {!gatewayConfigured && (
          <div
            role="status"
            className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-[var(--text-primary)]"
          >
            Online checkout is temporarily unavailable. Please contact support to complete your purchase.
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-[var(--text-primary)]">
            {error}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="store-first" className="block text-xs font-medium text-[var(--text-secondary)]">First name *</label>
            <input id="store-first" required value={form.buyerFirstName} onChange={(e) => setForm((p) => ({ ...p, buyerFirstName: e.target.value }))} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="store-last" className="block text-xs font-medium text-[var(--text-secondary)]">Last name</label>
            <input id="store-last" value={form.buyerLastName} onChange={(e) => setForm((p) => ({ ...p, buyerLastName: e.target.value }))} className={INPUT_CLASS} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="store-email" className="block text-xs font-medium text-[var(--text-secondary)]">Email (license &amp; download link) *</label>
            <input id="store-email" type="email" required value={form.buyerEmail} onChange={(e) => setForm((p) => ({ ...p, buyerEmail: e.target.value }))} className={INPUT_CLASS} />
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Linked to your signed-in account for instant access anytime under{" "}
              <Link href="/store/account" className="text-[var(--accent-tech-ink)] hover:underline">
                My Downloads
              </Link>
              .
            </p>
          </div>
          <div>
            <label htmlFor="store-phone" className="block text-xs font-medium text-[var(--text-secondary)]">WhatsApp / Phone *</label>
            <input id="store-phone" type="tel" required value={form.buyerPhone} onChange={(e) => setForm((p) => ({ ...p, buyerPhone: e.target.value }))} className={INPUT_CLASS} />
          </div>
        </div>
        <div>
          <label htmlFor="store-state" className="block text-xs font-medium text-[var(--text-secondary)]">State (optional)</label>
          <input id="store-state" value={form.buyerState} onChange={(e) => setForm((p) => ({ ...p, buyerState: e.target.value }))} className={INPUT_CLASS} placeholder="Delhi, Madhya Pradesh, Maharashtra..." />
        </div>
        <label className="flex items-start gap-2.5 pt-2 text-xs text-[var(--text-secondary)]">
          <input
            type="checkbox"
            required
            checked={form.acceptTerms}
            onChange={(e) => setForm((p) => ({ ...p, acceptTerms: e.target.checked }))}
            className="mt-0.5"
          />
          <span>I agree to the digital commercial license terms (no resale, redistribution, or re-uploading of source files).</span>
        </label>
      </div>

      <aside className="space-y-4 rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-6 lg:col-span-5">
        <h2 className="text-lg font-bold">Order Summary</h2>
        <ul className="space-y-2 text-xs">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between gap-2">
              <span className="truncate text-[var(--text-secondary)]">{item.title}</span>
              <span className="font-[var(--font-jetbrains-mono)] font-semibold">{formatMinorCurrency(item.priceMinor, item.currency)}</span>
            </li>
          ))}
        </ul>

        <div className="border-t border-[var(--border-subtle)] pt-4">
          <label htmlFor="store-coupon" className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <Tag className="h-3.5 w-3.5" aria-hidden="true" /> Promo Coupon (1 per order)
          </label>
          {appliedCoupon ? (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-3 py-2 text-xs">
              <span className="font-[var(--font-jetbrains-mono)] font-bold text-[var(--accent-creative-ink)]">
                {appliedCoupon.code} (-{formatMinorCurrency(appliedCoupon.discountMinor, "INR")})
              </span>
              <button
                type="button"
                onClick={() => {
                  setAppliedCoupon(null);
                  setCouponInput("");
                  setCouponMsg(null);
                }}
                aria-label={`Remove coupon ${appliedCoupon.code}`}
                className="inline-flex items-center gap-1 rounded border border-[var(--border-medium)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
              >
                <X className="h-3 w-3" aria-hidden="true" /> Remove
              </button>
            </div>
          ) : (
            <div className="mt-2 flex gap-2">
              <input
                id="store-coupon"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="ENTER CODE"
                className="w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs uppercase"
              />
              <button type="button" onClick={applyCoupon} className="shrink-0 rounded-lg border border-[var(--border-medium)] px-3 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]">
                Apply
              </button>
            </div>
          )}
          {couponMsg && (
            <p
              role={couponMsg.isError ? "alert" : "status"}
              className={`mt-1.5 text-[11px] font-medium ${
                couponMsg.isError
                  ? "text-[var(--text-danger)]"
                  : "text-[var(--accent-creative-ink)]"
              }`}
            >
              {couponMsg.text}
            </p>
          )}
        </div>

        <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--text-muted)]">Subtotal</span>
            <span className="font-[var(--font-jetbrains-mono)]">{formatMinorCurrency(subtotalMinor, "INR")}</span>
          </div>
          {discountMinor > 0 && (
            <div className="flex justify-between text-[var(--accent-creative-ink)]">
              <span>Discount ({appliedCoupon?.code})</span>
              <span className="font-[var(--font-jetbrains-mono)]">-{formatMinorCurrency(discountMinor, "INR")}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-base font-bold">
            <span>Total</span>
            <span className="font-[var(--font-jetbrains-mono)]">{formatMinorCurrency(totalMinor, "INR")}</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={busy || !gatewayConfigured}
          className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:opacity-50"
        >
          {busy
            ? "Processing..."
            : !gatewayConfigured
              ? "Configure Razorpay Keys to Pay"
              : paymentMode === "test"
                ? `Pay ${formatMinorCurrency(totalMinor, "INR")} (Test Mode)`
                : `Pay ${formatMinorCurrency(totalMinor, "INR")}`}
        </button>
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--text-muted)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
          Secured by Razorpay • Instant License Key
        </p>
      </aside>
    </form>
  );
}
