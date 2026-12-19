import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CreditCard, Receipt } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { PrintReceiptButton } from "@/components/academy/PrintReceiptButton";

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
        course: { select: { slug: true } },
      },
    }),
  ]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link href="/academy/dashboard" className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)] hover:underline">
        ← My Courses
      </Link>

      <h1 className="mt-3 text-3xl font-bold">Fees, Invoices &amp; Payment Receipts</h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Track pending academy fee invoices and download/print official Razorpay enrollment receipts.
      </p>

      <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
          <h2 className="text-lg font-bold">Fee Invoices</h2>
        </div>

        {invoices.length === 0 ? (
          <p className="mt-4 text-xs text-[var(--text-muted)]">No fee invoices on your account.</p>
        ) : (
          <div className="mt-4 space-y-3 text-xs">
            {invoices.map((inv) => (
              <div key={inv.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4">
                <div>
                  <p className="font-bold text-[var(--text-primary)]">{inv.title}</p>
                  <p className="mt-0.5 text-[var(--text-muted)]">
                    {inv.invoiceNumber} • {inv.academy.name}
                    {inv.dueDate ? ` • Due ${new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(inv.dueDate)}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-[var(--font-jetbrains-mono)] font-bold">
                    {formatMinorCurrency(inv.amountMinor, inv.currency)}
                  </span>
                  <span className="rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 font-semibold text-[var(--accent-creative-ink)]">
                    {inv.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            <h2 className="text-lg font-bold">Payment Receipts</h2>
          </div>
          {orders.length > 0 && <PrintReceiptButton />}
        </div>

        {orders.length === 0 ? (
          <p className="mt-4 text-xs text-[var(--text-muted)]">No course checkout orders yet.</p>
        ) : (
          <div className="mt-4 space-y-3 text-xs">
            {orders.map((order) => (
              <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4">
                <div>
                  <p className="font-bold text-[var(--text-primary)]">{order.courseTitleSnapshot}</p>
                  <p className="mt-0.5 text-[var(--text-muted)]">
                    Receipt #{order.receiptNumber} • {order.academy.name}
                    {order.paidAt ? ` • Paid ${new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(order.paidAt)}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-[var(--font-jetbrains-mono)] font-bold">
                    {formatMinorCurrency(order.totalAmountMinor, order.currency)}
                  </span>
                  <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 font-semibold">
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
