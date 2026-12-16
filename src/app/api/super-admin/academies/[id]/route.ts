import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { updateAcademySchema } from "@/modules/academy/academy.schema";
import { updateAcademyBySuperAdmin } from "@/modules/academy/super-admin.service";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireSuperAdmin();
    const academyId = z.string().uuid("Invalid academy ID").parse((await context.params).id);
    const input = updateAcademySchema.parse(await req.json());
    const academy = await updateAcademyBySuperAdmin(admin.user.id, academyId, input);
    return apiOk({ academy }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
