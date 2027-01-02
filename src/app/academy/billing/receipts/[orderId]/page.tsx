import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { NotFoundError } from "@/lib/http";
import { requireStudentPaymentOrder } from "@/modules/academy/student-billing.repo";
import { isPaidPaymentReceipt } from "@/modules/academy/billing-summary";
import { BillingPrintButton } from "@/components/academy/BillingPrintButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Payment Receipt — Veyomint Academy",
  robots: NOINDEX_ROBOTS,
};

function formatDate(date: Date | null): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default async function StudentPaymentReceiptPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  let session;
  try {
    session = await requireUser();
  } catch {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/academy/billing/receipts/${orderId}`)}`);
  }

  let order;
  try {
    order = await requireStudentPaymentOrder(session.user.id, orderId);
  } catch (err) {
    if (err instanceof NotFoundError) notFound();
    throw err;
  }

  const isReceipt = isPaidPaymentReceipt(order.status);

  return (
    <div
      data-academy-billing-print=""
      className="academy-billing-print mx-auto max-w-3xl px-4 py-10 sm:px-6"
    >
      <p className="billing-print-brand hidden text-lg font-bold text-[#101010] print:block">Veyomint</p>
      <div className="billing-screen-only flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/academy/billing"
          className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)] hover:underline"
        >
          ← Fees &amp; receipts
        </Link>
        {isReceipt ? <BillingPrintButton /> : null}
      </div>

      <h1 className="mt-4 text-2xl font-bold">
        {isReceipt ? "Course payment receipt" : "Course payment record"}
      </h1>
      {!isReceipt ? (
        <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-[var(--text-primary)]">
          This checkout is <strong>{order.status}</strong>. A printable receipt is available only after
          successful payment.
        </p>
      ) : (
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Payment confirmation for your Veyomint Academy enrollment checkout.
        </p>
      )}

      <dl className="billing-print-record mt-8 grid gap-3 text-sm">
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Receipt number</dt>
          <dd className="font-[var(--font-jetbrains-mono)] font-semibold">{order.receiptNumber}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Payment status</dt>
          <dd className="font-semibold">{order.status}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Payment date</dt>
          <dd>{formatDate(order.paidAt)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Student</dt>
          <dd>{order.user.name ?? order.user.email}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Academy</dt>
          <dd>{order.academy.name}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Course</dt>
          <dd className="text-right">{order.courseTitleSnapshot}</dd>
        </div>
        {order.taxMinor > 0 ? (
          <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
            <dt className="text-[var(--text-muted)]">Tax component</dt>
            <dd>{formatMinorCurrency(order.taxMinor, order.currency)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Payment method</dt>
          <dd className="capitalize">{order.provider}</dd>
        </div>
        <div className="flex justify-between gap-4 pt-2">
          <dt className="text-[var(--text-muted)]">Amount</dt>
          <dd className="text-lg font-bold">{formatMinorCurrency(order.totalAmountMinor, order.currency)}</dd>
        </div>
      </dl>
    </div>
  );
}