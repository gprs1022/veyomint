import { revalidatePath } from "next/cache";
import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS, ValidationError } from "@/lib/http";
import { recordAdminAudit } from "@/modules/admin/admin.service";
import { prisma } from "@/lib/db";
import { publishCreatorApplication } from "@/modules/store/creator-application.service";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;

    const result = await publishCreatorApplication(id, admin.user.id);

    await prisma.$transaction(async (tx) => {
      await recordAdminAudit(tx, {
        actorId: admin.user.id,
        action: "CREATOR_APPLICATION_PUBLISHED",
        targetType: "creator_application",
        targetId: id,
        metadata: result,
      });
    });

    revalidatePath("/store/creators");
    revalidatePath("/store/voice-artists");
    revalidatePath("/store/script-writers");

    return apiOk(result, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "NOT_FOUND") {
        return handleApiError(new ValidationError("Application not found."), requestId, PRIVATE_NO_STORE_HEADERS);
      }
      if (err.message === "REJECTED") {
        return handleApiError(new ValidationError("Rejected applications cannot be published."), requestId, PRIVATE_NO_STORE_HEADERS);
      }
    }
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}