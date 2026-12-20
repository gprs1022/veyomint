import { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { listUserRoleApplications } from "@/modules/account/capabilities.repo";
import { getCapabilitiesForSession } from "@/modules/account/capabilities.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const session = await requireUser();
    const [capabilities, applications] = await Promise.all([
      getCapabilitiesForSession(session.user.id),
      listUserRoleApplications(session.user.id),
    ]);
    return apiOk({ capabilities, applications }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}