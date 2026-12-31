import { requireUser } from "@/lib/auth/guards";
import { shouldShowMarketplaceRolesNav } from "@/modules/account/account-marketplace-visibility";
import { ACCOUNT_APPLICATION_STATUS_PATH } from "@/modules/account/account-hub.copy";
import { listUserCapabilities } from "@/modules/account/capabilities.repo";
import { redirect } from "next/navigation";

/** Legacy route — buyer-only users go to overview; others canonicalize to application status. */
export default async function AccountMarketplaceRolesRedirectPage() {
  const session = await requireUser();
  const capabilities = await listUserCapabilities(session.user.id);

  if (!shouldShowMarketplaceRolesNav(session.user, capabilities)) {
    redirect("/account");
  }

  redirect(ACCOUNT_APPLICATION_STATUS_PATH);
}