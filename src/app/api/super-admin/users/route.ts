import { NextRequest } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { superAdminUserSearchSchema } from "@/modules/academy/academy.schema";
import { searchUsersForSuperAdmin } from "@/modules/academy/super-admin-access.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireSuperAdmin();
    const email = req.nextUrl.searchParams.get("email") ?? "";
    const input = superAdminUserSearchSchema.parse({ email });
    const users = await searchUsersForSuperAdmin(input.email);
    return apiOk({ users }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}