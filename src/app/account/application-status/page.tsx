import { requireUser } from "@/lib/auth/guards";
import { ManageRolesClient } from "@/components/account/ManageRolesClient";
import { ACCOUNT_APPLICATION_STATUS_TITLE } from "@/modules/account/account-hub.copy";
import { canAccessApplicationStatusPage } from "@/modules/account/account-marketplace-visibility";
import { listUserCapabilities } from "@/modules/account/capabilities.repo";
import { redirect } from "next/navigation";

type SearchParams = { submitted?: string };

export default async function AccountApplicationStatusPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await requireUser();
  const capabilities = await listUserCapabilities(session.user.id);
  const { submitted } = await searchParams;

  if (!canAccessApplicationStatusPage(capabilities, { submitted })) {
    redirect("/account");
  }

  return (
    <>
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
        {ACCOUNT_APPLICATION_STATUS_TITLE}
      </h1>
      <div className="mt-6">
        <ManageRolesClient
          userRole={session.user.role}
          capabilities={capabilities}
          variant="partner-only"
          submittedNotice={submitted ?? null}
        />
      </div>
    </>
  );
}