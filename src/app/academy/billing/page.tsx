import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CreditCard, Receipt } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { BillingPrintButton } from "@/components/academy/BillingPrintButton";
import { summarizeAcademyBilling, isPaidPaymentReceipt } from "@/modules/academy/billing-summary";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fees & Receipts — Veyomint Academy",
  robots: NOINDEX_ROBOTS,
};

export default async function StudentBillingPage() {
  let session;
  try {
    session = await requireUser();
  } catch {
    redirect("/login?callbackUrl=/academy/billing");
  }

  const [invoices, orders] = await Promise.all([
    prisma.feeInvoice.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        invoiceNumber: true,
        title: true,
        amountMinor: true,
        currency: true,
        status: true,
        dueDate: true,
        paidAt: true,
        orderId: true,
        academy: { select: { name: true } },
      },
    }),
    prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        receiptNumber: true,
        courseTitleSnapshot: true,
        totalAmountMinor: true,
        currency: true,
        status: true,
        paidAt: true,
        academy: { select: { name: true } },
      },
    }),
  ]);

  const summary = summarizeAcademyBilling(invoices, orders);
  const currency = invoices[0]?.currency ?? orders[0]?.currency ?? "INR";

  return (
    <div
      data-academy-billing-print=""
      className="academy-billing-print mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <p className="billing-print-brand hidden text-lg font-bold text-[#101010] print:block">
        Veyomint Academy — Fees &amp; Receipts
      </p>
      <Link
        href="/academy/dashboard"
        className="billing-screen-only text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)] hover:underline"
      >
        ← My Courses
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Fees &amp; payment records</h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
            <strong>Fee invoices</strong> are amounts your academy bills you (installments, cohort fees, or
            manual invoices). <strong>Payment receipts</strong> confirm successful course checkout payments
            processed through the payment gateway. A receipt does not always have a separate fee invoice row.
          </p>
        </div>
        {(invoices.length > 0 || orders.length > 0) && (
          <BillingPrintButton label="Print summary / Save as PDF" />
        )}
      </div>

      {(summary.pendingInvoiceCount > 0 || summary.paymentReceiptCount > 0) && (
        <div className="billing-screen-only mt-6 grid gap-3 sm:grid-cols-2">
          {summary.pendingInvoiceCount > 0 ? (
            <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm">
              <span className="text-[var(--text-muted)]">Pending fee invoices: </span>
              <span className="font-semibold">{summary.pendingInvoiceCount}</span>
              {" · "}
              <span className="font-[var(--font-jetbrains-mono)]">
                {formatMinorCurrency(summary.pendingInvoiceTotalMinor, currency)}
              </span>
            </p>
          ) : null}
          {summary.paymentReceiptCount > 0 ? (
            <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm">
              <span className="text-[var(--text-muted)]">Paid enrollments (receipts): </span>
              <span className="font-semibold">{summary.paymentReceiptCount}</span>
              {" · "}
              <span className="font-[var(--font-jetbrains-mono)]">
                {formatMinorCurrency(summary.paymentReceiptTotalMinor, currency)}
              </span>
            </p>
          ) : null}
        </div>
      )}

      <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
          <h2 className="text-lg font-bold">Fee invoices</h2>
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Academy-issued fee requests. Pay through instructions from your academy admin when due.
        </p>

        {invoices.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--text-muted)]">No fee invoices on your account.</p>
        ) : (
          <ul className="mt-4 space-y-3 text-sm">
            {invoices.map((inv) => (
              <li
                key={inv.id}
                className="billing-print-record flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[var(--text-primary)]">{inv.title}</p>
                  <p className="mt-0.5 text-[var(--text-muted)]">
                    {inv.invoiceNumber} · {inv.academy.name}
                    {inv.dueDate
                      ? ` · Due ${new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(inv.dueDate)}`
                      : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-[var(--font-jetbrains-mono)] font-bold">
                    {formatMinorCurrency(inv.amountMinor, inv.currency)}
                  </span>
                  <span className="rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-creative-ink)]">
                    {inv.status}
                  </span>
                  <Link
                    href={`/academy/billing/invoices/${inv.id}`}
                    className="billing-screen-only text-xs font-semibold text-[var(--accent-creative-ink)] hover:underline"
                  >
                    View invoice
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
          <h2 className="text-lg font-bold">Payment receipts</h2>
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Checkout payment confirmations for course enrollments (successful payments only for printable
          receipts).
        </p>

        {orders.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--text-muted)]">No course checkout orders yet.</p>
        ) : (
          <ul className="mt-4 space-y-3 text-sm">
            {orders.map((order) => (
              <li
                key={order.id}
                className="billing-print-record flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[var(--text-primary)]">{order.courseTitleSnapshot}</p>
                  <p className="mt-0.5 text-[var(--text-muted)]">
                    Receipt #{order.receiptNumber} · {order.academy.name}
                    {order.paidAt
                      ? ` · Paid ${new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(order.paidAt)}`
                      : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-[var(--font-jetbrains-mono)] font-bold">
                    {formatMinorCurrency(order.totalAmountMinor, order.currency)}
                  </span>
                  <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-xs font-semibold">
                    {order.status}
                  </span>
                  <Link
                    href={`/academy/billing/receipts/${order.id}`}
                    className="billing-screen-only text-xs font-semibold text-[var(--accent-creative-ink)] hover:underline"
                  >
                    {isPaidPaymentReceipt(order.status) ? "View receipt" : "View record"}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}