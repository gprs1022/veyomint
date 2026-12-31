import { AdminPageHeader } from "@/components/admin/AdminDashboardUi";
import { AdminPaymentsClient } from "@/components/admin/AdminPaymentsClient";
import { getAdminPaymentOpsData } from "@/modules/billing/payment-admin.service";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const data = await getAdminPaymentOpsData();
  const now = new Date();
  const defaultMonth = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;

  return (
    <>
      <AdminPageHeader
        label="Operations"
        title="Payments &amp; Reconciliation"
        description="Stuck Razorpay checkouts, manual sync, and monthly paid-order CSV export."
      />
      <AdminPaymentsClient
        academyStuck={data.academyStuck.map((o) => ({
          ...o,
          createdAt: o.createdAt.toISOString(),
        }))}
        storeStuck={data.storeStuck.map((o) => ({
          ...o,
          createdAt: o.createdAt.toISOString(),
        }))}
        paidLast7Days={data.paidLast7Days}
        defaultMonth={defaultMonth}
      />
    </>
  );
}