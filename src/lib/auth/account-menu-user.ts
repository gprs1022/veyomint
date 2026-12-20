import type { AuthenticatedSession } from "@/lib/auth/session";
import type { AccountMenuUser } from "@/components/account/AccountMenu";
import { listUserCapabilities } from "@/modules/account/capabilities.repo";

export async function buildAccountMenuUser(
  session: AuthenticatedSession,
): Promise<AccountMenuUser> {
  const capabilities = await listUserCapabilities(session.user.id);
  return {
    name: session.user.name,
    email: session.user.email,
    role: session.user.role,
    customerRole: session.user.customerRole,
    staffAcademyName: session.user.staffAcademy?.name ?? null,
    capabilities,
  };
}