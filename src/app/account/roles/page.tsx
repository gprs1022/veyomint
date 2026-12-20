import { requireUser } from "@/lib/auth/guards";
import { ManageRolesClient } from "@/components/account/ManageRolesClient";
import { listUserCapabilities } from "@/modules/account/capabilities.repo";

export default async function AccountRolesPage() {
  const session = await requireUser();
  const capabilities = await listUserCapabilities(session.user.id);

  return (
    <>
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Manage roles</h1>
      <p className="mt-1 text-sm text-[var(--text-muted)]">
        Buyer is active by default. Marketplace roles require admin approval.
      </p>
      <div className="mt-8">
        <ManageRolesClient userRole={session.user.role} capabilities={capabilities} />
      </div>
    </>
  );
}