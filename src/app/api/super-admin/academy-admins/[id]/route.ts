import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { updateAcademyAdminSchema } from "@/modules/academy/academy.schema";
import { updateAcademyAdminAccount } from "@/modules/academy/super-admin.service";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireSuperAdmin();
    const userId = z.string().uuid("Invalid user ID").parse((await context.params).id);
    const input = updateAcademyAdminSchema.parse(await req.json());
    const academyAdmin = await updateAcademyAdminAccount(admin.user.id, userId, input);
    return apiOk({ academyAdmin }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
