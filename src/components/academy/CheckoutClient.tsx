"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { trackConversionEvent } from "@/lib/analytics";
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

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window !== "undefined" && window.Razorpay) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutClient({
  courseSlug,
  courseTitle,
  formattedPrice,
  studentName,
  studentEmail,
  paymentMode = "unconfigured",
  gatewayConfigured = false,
}: {
  courseSlug: string;
  courseTitle: string;
  formattedPrice: string;
  studentName: string;
  studentEmail: string;
  paymentMode?: "test" | "live" | "unconfigured";
  gatewayConfigured?: boolean;
}) {
  const router = useRouter();
  const idempotencyKey = useMemo(() => {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return `chk_${crypto.randomUUID()}`;
    }
    return `chk_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  }, []);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePayNow() {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/academy/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug, idempotencyKey }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to initialize checkout.");
        setLoading(false);
        return;
      }

      const order = json.data as {
        orderId: string;
        providerOrderId: string;
        publicKeyId: string;
        amountMinor: number;
        currency: string;
        courseTitle: string;
      };

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError("Unable to load payment gateway script. Please disable strict blockers and retry.");
        setLoading(false);
        return;
      }

      trackConversionEvent("academy_enroll_start", {
        course_slug: courseSlug,
        currency: order.currency,
        value: Number((order.amountMinor / 100).toFixed(2)),
      });

      const rzp = new window.Razorpay({
        key: order.publicKeyId,
        amount: order.amountMinor,
        currency: order.currency,
        name: "Veyomint Academy",
        description: order.courseTitle,
        order_id: order.providerOrderId,
        prefill: {
          name: studentName,
          email: studentEmail,
        },
        theme: { color: "#00E575" },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
        handler: async (paymentResult: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/academy/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: order.orderId,
                providerOrderId: paymentResult.razorpay_order_id,
                providerPaymentId: paymentResult.razorpay_payment_id,
                signature: paymentResult.razorpay_signature,
              }),
            });
            const verifyJson = await verifyRes.json();
            if (!verifyRes.ok || !verifyJson.ok) {
              setError("Payment verify ho raha hai… Agar amount cut ho chuka hai, thoda wait karein.");
              const polled = await pollPaymentOrderStatus({
                orderId: order.orderId,
                scope: "academy",
              });
              if (polled.paid) {
                router.push(`/academy/dashboard/${courseSlug}`);
                router.refresh();
                return;
              }
              setError(
                verifyJson?.error?.message ??
                  "Payment verification failed. If charged, contact support with your receipt.",
              );
              setLoading(false);
              return;
            }
            trackConversionEvent("academy_enroll_complete", {
              course_slug: courseSlug,
              currency: order.currency,
              value: Number((order.amountMinor / 100).toFixed(2)),
            });
            router.push(`/academy/dashboard/${courseSlug}`);
            router.refresh();
          } catch {
            setError("Verification request failed. Refresh My Courses shortly.");
            setLoading(false);
          }
        },
      });

      rzp.on("payment.failed", (response) => {
        setError(
          response.error?.description ??
            response.error?.reason ??
            "Payment failed at the gateway. Please try again.",
        );
        setLoading(false);
      });

      rzp.open();
    } catch {
      setError("Network error initializing payment. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {paymentMode === "test" && gatewayConfigured && (
        <div
          role="status"
          className="rounded-lg border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] px-4 py-2.5 text-xs font-medium text-[var(--accent-tech-ink)]"
        >
          Razorpay Test Mode active (<code className="font-mono">rzp_test_*</code>) — use Razorpay test UPI/card credentials; no real money will be charged.
        </div>
      )}

      {!gatewayConfigured && (
        <div
          role="status"
          className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-[var(--text-primary)]"
        >
          Online checkout is temporarily unavailable. Please contact Veyomint Academy support to complete your enrollment.
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-[var(--text-primary)]">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-[var(--text-secondary)]">Course</span>
          <span className="font-medium">{courseTitle}</span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[var(--text-secondary)]">Student</span>
          <span>{studentEmail}</span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-base font-bold">
          <span>Total Due</span>
          <span className="font-[var(--font-jetbrains-mono)] text-[var(--accent-creative-ink)]">
            {formattedPrice}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handlePayNow}
        disabled={loading || !gatewayConfigured}
        className="flex h-12 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:opacity-50"
      >
        {loading
          ? "Processing Checkout..."
          : !gatewayConfigured
            ? "Configure Razorpay Test Keys to Pay"
            : paymentMode === "test"
              ? `Pay ${formattedPrice} (Test Mode) & Unlock Access`
              : `Pay ${formattedPrice} & Unlock Access`}
      </button>

      <p className="flex items-center justify-center gap-1.5 text-xs text-[var(--text-muted)]">
        <ShieldCheck className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
        Server-verified checkout • Immediate access to WhatsApp, Telegram &amp; Classes
      </p>
    </div>
  );
}
