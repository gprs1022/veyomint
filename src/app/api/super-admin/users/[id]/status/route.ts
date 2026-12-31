import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { patchUserStatusSchema } from "@/modules/account/super-admin-users.schema";
import { setUserActiveStatusBySuperAdmin } from "@/modules/account/super-admin-users.service";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireSuperAdmin();
    const { id } = await ctx.params;
    const targetUserId = z.string().uuid().parse(id);
    const input = patchUserStatusSchema.parse(await req.json());
    const user = await setUserActiveStatusBySuperAdmin(admin.user.id, targetUserId, input);
    return apiOk({ user }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}