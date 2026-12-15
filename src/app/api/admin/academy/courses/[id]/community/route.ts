import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { updateCommunityLinksSchema } from "@/modules/admin/admin.schema";
import { updateCourseCommunityLinks } from "@/modules/admin/admin.service";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireAdmin();
    const { id: rawId } = await context.params;
    const id = z.string().uuid("Invalid course ID").parse(rawId);
    const body = await req.json();
    const input = updateCommunityLinksSchema.parse(body);

    const link = await updateCourseCommunityLinks({
      actorId: admin.user.id,
      courseId: id,
      ...input,
    });

    return apiOk({ link }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
