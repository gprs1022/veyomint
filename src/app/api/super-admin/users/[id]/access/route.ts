import { NextRequest } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { patchUserAccessSchema } from "@/modules/academy/academy.schema";
import { patchUserAccessBySuperAdmin } from "@/modules/academy/super-admin-access.service";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireSuperAdmin();
    const { id } = await context.params;
    const input = patchUserAccessSchema.parse(await req.json());
    const user = await patchUserAccessBySuperAdmin(admin.user.id, id, input);
    return apiOk({ user }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}