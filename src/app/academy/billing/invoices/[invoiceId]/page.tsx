import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { NotFoundError } from "@/lib/http";
import { requireStudentFeeInvoice } from "@/modules/academy/student-billing.repo";
import { BillingPrintButton } from "@/components/academy/BillingPrintButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fee Invoice — Veyomint Academy",
  robots: NOINDEX_ROBOTS,
};

function formatDate(date: Date | null): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(date);
}

export default async function StudentFeeInvoiceDocumentPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;

  let session;
  try {
    session = await requireUser();
  } catch {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/academy/billing/invoices/${invoiceId}`)}`);
  }

  let invoice;
  try {
    invoice = await requireStudentFeeInvoice(session.user.id, invoiceId);
  } catch (err) {
    if (err instanceof NotFoundError) notFound();
    throw err;
  }

  const courseLine = invoice.course?.title ?? invoice.title;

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
        <BillingPrintButton />
      </div>

      <h1 className="mt-4 text-2xl font-bold">Academy fee invoice</h1>
      <p className="mt-1 text-sm text-[var(--text-muted)]">
        This is a fee invoice issued by your academy (not a tax invoice unless your academy has provided
        separate tax documentation).
      </p>

      <dl className="billing-print-record mt-8 grid gap-3 text-sm">
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Invoice number</dt>
          <dd className="font-[var(--font-jetbrains-mono)] font-semibold">{invoice.invoiceNumber}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Issued</dt>
          <dd>{formatDate(invoice.createdAt)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Due date</dt>
          <dd>{formatDate(invoice.dueDate)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Status</dt>
          <dd className="font-semibold">{invoice.status}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Academy</dt>
          <dd>{invoice.academy.name}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Student</dt>
          <dd>{invoice.user.name ?? invoice.user.email}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
          <dt className="text-[var(--text-muted)]">Description</dt>
          <dd className="text-right">{courseLine}</dd>
        </div>
        <div className="flex justify-between gap-4 pt-2">
          <dt className="text-[var(--text-muted)]">Amount due</dt>
          <dd className="text-lg font-bold">{formatMinorCurrency(invoice.amountMinor, invoice.currency)}</dd>
        </div>
        {invoice.paidAt ? (
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--text-muted)]">Paid on</dt>
            <dd>{formatDate(invoice.paidAt)}</dd>
          </div>
        ) : null}
        {invoice.notes ? (
          <p className="col-span-2 mt-2 text-xs text-[var(--text-secondary)]">
            <strong>Note:</strong> {invoice.notes}
          </p>
        ) : null}
      </dl>
    </div>
  );
}