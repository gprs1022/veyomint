import Link from "next/link";
import { RequeueDeadOutboxButton } from "@/components/admin/RequeueDeadOutboxButton";
import {
  AdminListRow,
  AdminPageHeader,
  AdminPanel,
  AdminStatCard,
} from "@/components/admin/AdminDashboardUi";
import { getAdminOverviewData } from "@/modules/admin/admin.service";
import { formatMinorCurrency } from "@/modules/cms/cms.types";

function formatAuditTimestamp(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const data = await getAdminOverviewData();

  return (
    <>
      <AdminPageHeader
        label="Operations"
        title="Dashboard"
        description="Live revenue, student enrollments, inquiries, and audit trail."
        actions={
          <>
            <Link
              href="/admin/academy"
              className="inline-flex min-h-10 items-center rounded-lg bg-[var(--accent-creative)] px-4 text-xs font-semibold text-[var(--text-inverse)]"
            >
              Manage academy
            </Link>
            <Link
              href="/admin/cms"
              className="inline-flex min-h-10 items-center rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-4 text-xs font-semibold"
            >
              Manage CMS
            </Link>
          </>
        }
      />

      {data.deadOutboxJobs > 0 && (
        <div role="alert" className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-[var(--text-primary)]">
          {data.deadOutboxJobs} outbox email job(s) reached DEAD status. Check Resend credentials and worker logs.
          <RequeueDeadOutboxButton count={data.deadOutboxJobs} />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Total paid revenue"
          value={formatMinorCurrency(data.totalRevenueMinor, "INR")}
          icon="rupee"
          tone="creative"
        />
        <AdminStatCard label="Active enrollments" value={String(data.activeEnrollments)} icon="graduation" />
        <AdminStatCard label="New inquiries" value={String(data.newInquiries)} icon="inbox" tone="tech" />
        <AdminStatCard label="Upcoming live classes" value={String(data.upcomingClasses)} icon="video" tone="creative" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AdminPanel title="Recent orders">
          {data.recentOrders.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No orders recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {data.recentOrders.map((order) => (
                <AdminListRow
                  key={order.id}
                  title={order.courseTitleSnapshot}
                  meta={`${order.receiptNumber} · ${order.user.email}`}
                  trailing={
                    <div className="text-right text-xs">
                      <p className="font-[var(--font-jetbrains-mono)] font-semibold">
                        {formatMinorCurrency(order.totalAmountMinor, order.currency)}
                      </p>
                      <p className="text-[var(--text-muted)]">{order.status}</p>
                    </div>
                  }
                />
              ))}
            </div>
          )}
        </AdminPanel>

        <AdminPanel title="Recent audit log">
          {data.recentAuditLogs.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No admin actions logged yet.</p>
          ) : (
            <div className="space-y-2">
              {data.recentAuditLogs.map((log) => (
                <AdminListRow
                  key={log.id}
                  title={log.action}
                  meta={`${log.targetType} · ${log.actor.email}`}
                  trailing={
                    <span className="text-[10px] text-[var(--text-muted)]">{formatAuditTimestamp(log.createdAt)}</span>
                  }
                />
              ))}
            </div>
          )}
        </AdminPanel>
      </div>
    </>
  );
}