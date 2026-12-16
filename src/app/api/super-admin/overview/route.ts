import { NextRequest } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { getSuperAdminOverviewData } from "@/modules/academy/super-admin.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireSuperAdmin();
    const overview = await getSuperAdminOverviewData();
    return apiOk(overview, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
