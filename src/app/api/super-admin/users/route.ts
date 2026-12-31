import { NextRequest } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import {
  superAdminLegacyEmailSearchSchema,
  superAdminUsersListQuerySchema,
} from "@/modules/account/super-admin-users.schema";
import {
  listUsersForSuperAdmin,
  searchUsersByEmailLegacy,
} from "@/modules/account/super-admin-users.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireSuperAdmin();
    const params = Object.fromEntries(req.nextUrl.searchParams);

    // Legacy: `?email=` only (Super Admin portal search tab).
    if (params.email && !params.page && !params.q) {
      const legacy = superAdminLegacyEmailSearchSchema.parse({ email: params.email });
      const users = await searchUsersByEmailLegacy(legacy.email);
      return apiOk({ users }, { headers: PRIVATE_NO_STORE_HEADERS });
    }

    const merged = { ...params };
    if (params.email && !params.q) {
      merged.q = params.email;
    }

    const query = superAdminUsersListQuerySchema.parse(merged);
    const result = await listUsersForSuperAdmin(query);
    return apiOk(result, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}