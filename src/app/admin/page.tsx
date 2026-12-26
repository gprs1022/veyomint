import Link from "next/link";
import { getAdminOverviewData } from "@/modules/admin/admin.service";
import { formatMinorCurrency } from "@/modules/cms/cms.types";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const data = await getAdminOverviewData();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Operations Overview</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Live revenue, student enrollments, inquiries, and audit trail.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/academy"
            className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]"
          >
            Manage Academy
          </Link>
          <Link
            href="/admin/cms"
            className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold"
          >
            Manage CMS
          </Link>
        </div>
      </div>

      {data.deadOutboxJobs > 0 && (
        <div role="alert" className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-[var(--text-primary)]">
          {data.deadOutboxJobs} outbox email job(s) reached DEAD status. Check Resend credentials and worker logs.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total Paid Revenue</p>
          <p className="mt-2 font-[var(--font-jetbrains-mono)] text-2xl font-bold text-[var(--accent-creative-ink)]">
            {formatMinorCurrency(data.totalRevenueMinor, "INR")}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Active Enrollments</p>
          <p className="mt-2 font-[var(--font-jetbrains-mono)] text-2xl font-bold">
            {data.activeEnrollments}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">New Inquiries</p>
          <p className="mt-2 font-[var(--font-jetbrains-mono)] text-2xl font-bold text-[var(--accent-tech-ink)]">
            {data.newInquiries}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Upcoming Live Classes</p>
          <p className="mt-2 font-[var(--font-jetbrains-mono)] text-2xl font-bold">
            {data.upcomingClasses}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <h2 className="text-base font-bold">Recent Orders</h2>
          {data.recentOrders.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--text-muted)]">No orders recorded yet.</p>
          ) : (
            <div className="mt-4 space-y-2.5 text-xs">
              {data.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{order.courseTitleSnapshot}</p>
                    <p className="truncate text-[var(--text-muted)]">
                      {order.receiptNumber} • {order.user.email}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-[var(--font-jetbrains-mono)] font-semibold">
                      {formatMinorCurrency(order.totalAmountMinor, order.currency)}
                    </p>
                    <p className="text-[var(--text-muted)]">{order.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <h2 className="text-base font-bold">Recent Audit Log</h2>
          {data.recentAuditLogs.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--text-muted)]">No admin actions logged yet.</p>
          ) : (
            <div className="mt-4 space-y-2.5 text-xs">
              {data.recentAuditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3"
                >
                  <div>
                    <p className="font-[var(--font-jetbrains-mono)] font-semibold text-[var(--accent-tech-ink)]">
                      {log.action}
                    </p>
                    <p className="text-[var(--text-muted)]">
                      {log.targetType} • {log.actor.email}
                    </p>
                  </div>
                  <span className="text-[var(--text-muted)]">
                    {log.createdAt.toISOString().slice(0, 10)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
