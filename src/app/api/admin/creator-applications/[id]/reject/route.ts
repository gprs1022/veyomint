import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS, ValidationError } from "@/lib/http";
import { recordAdminAudit } from "@/modules/admin/admin.service";
import { rejectCreatorApplication } from "@/modules/store/creator-application.service";

export const dynamic = "force-dynamic";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = _req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const updated = await rejectCreatorApplication(id);
    if (updated.count === 0) {
      return handleApiError(
        new ValidationError("Application not found or already reviewed."),
        requestId,
        PRIVATE_NO_STORE_HEADERS,
      );
    }
    await prisma.$transaction(async (tx) => {
      await recordAdminAudit(tx, {
        actorId: admin.user.id,
        action: "CREATOR_APPLICATION_REJECTED",
        targetType: "creator_application",
        targetId: id,
        metadata: {},
      });
    });
    return apiOk({ applicationId: id, status: "REJECTED" }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}