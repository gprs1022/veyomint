"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatMinorCurrency } from "@/modules/cms/cms.types";

type StuckAcademyOrder = {
  id: string;
  receiptNumber: string;
  status: string;
  totalAmountMinor: number;
  currency: string;
  providerOrderId: string | null;
  failureReason: string | null;
  createdAt: string;
  courseTitleSnapshot: string;
  user: { email: string };
};

type StuckStoreOrder = {
  id: string;
  orderNumber: string;
  status: string;
  totalAmountMinor: number;
  currency: string;
  providerOrderId: string | null;
  failureReason: string | null;
  createdAt: string;
  buyerEmail: string;
};

export function AdminPaymentsClient({
  academyStuck,
  storeStuck,
  paidLast7Days,
  defaultMonth,
}: {
  academyStuck: StuckAcademyOrder[];
  storeStuck: StuckStoreOrder[];
  paidLast7Days: { academy: number; store: number };
  defaultMonth: string;
}) {
  const router = useRouter();
  const [month, setMonth] = useState(defaultMonth);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function syncOrder(scope: "academy" | "store", orderId: string) {
    setBusyId(`${scope}:${orderId}`);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/payments/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope, orderId }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Sync failed.");
        return;
      }
      setMessage(json.data.synced ? "Razorpay sync completed." : (json.data.reason ?? "No change."));
      router.refresh();
    } catch {
      setError("Network error during sync.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      {message ? (
        <div role="status" className="rounded-xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] p-3 text-sm">
          {message}
        </div>
      ) : null}
      {error ? (
        <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm">
          <p className="text-[var(--text-muted)]">Academy paid (7 days)</p>
          <p className="mt-1 text-2xl font-bold">{paidLast7Days.academy}</p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm">
          <p className="text-[var(--text-muted)]">Store paid (7 days)</p>
          <p className="mt-1 text-2xl font-bold">{paidLast7Days.store}</p>
        </div>
      </div>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">Monthly reconciliation CSV</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">Paid / refunded Academy + Store orders for accounting review.</p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="payments-month" className="text-xs text-[var(--text-secondary)]">
              Month (YYYY-MM)
            </label>
            <input
              id="payments-month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              pattern="\d{4}-\d{2}"
              className="mt-1 block rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
          </div>
          <a
            href={`/api/admin/payments/reconciliation?month=${encodeURIComponent(month)}`}
            className="inline-flex min-h-10 items-center rounded-lg bg-[var(--accent-tech)] px-4 text-xs font-semibold text-[var(--text-inverse)]"
          >
            Download CSV
          </a>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">Stuck Academy checkouts</h2>
        {academyStuck.length === 0 ? (
          <p className="mt-3 text-xs text-[var(--text-muted)]">No pending/failed Razorpay academy orders.</p>
        ) : (
          <ul className="mt-4 space-y-2 text-xs">
            {academyStuck.map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-3"
              >
                <div>
                  <p className="font-semibold">{order.courseTitleSnapshot}</p>
                  <p className="text-[var(--text-muted)]">
                    {order.receiptNumber} · {order.status} · {order.user.email}
                  </p>
                  <p className="text-[var(--text-muted)]">
                    {formatMinorCurrency(order.totalAmountMinor, order.currency)} · Razorpay {order.providerOrderId}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === `academy:${order.id}`}
                  onClick={() => syncOrder("academy", order.id)}
                  className="rounded-lg border border-[var(--border-medium)] px-3 py-1.5 font-semibold hover:bg-[var(--bg-surface-hover)] disabled:opacity-50"
                >
                  Sync with Razorpay
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">Stuck Store checkouts</h2>
        {storeStuck.length === 0 ? (
          <p className="mt-3 text-xs text-[var(--text-muted)]">No pending/failed Razorpay store orders.</p>
        ) : (
          <ul className="mt-4 space-y-2 text-xs">
            {storeStuck.map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-3"
              >
                <div>
                  <p className="font-semibold">{order.orderNumber}</p>
                  <p className="text-[var(--text-muted)]">
                    {order.status} · {order.buyerEmail}
                  </p>
                  <p className="text-[var(--text-muted)]">
                    {formatMinorCurrency(order.totalAmountMinor, order.currency)} · Razorpay {order.providerOrderId}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === `store:${order.id}`}
                  onClick={() => syncOrder("store", order.id)}
                  className="rounded-lg border border-[var(--border-medium)] px-3 py-1.5 font-semibold hover:bg-[var(--bg-surface-hover)] disabled:opacity-50"
                >
                  Sync with Razorpay
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}