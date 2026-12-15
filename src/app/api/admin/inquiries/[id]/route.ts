import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { updateInquiryStatusSchema } from "@/modules/admin/admin.schema";
import { recordAdminAudit } from "@/modules/admin/admin.service";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireAdmin();
    const { id: rawId } = await context.params;
    const id = z.string().uuid("Invalid inquiry ID").parse(rawId);
    const body = await req.json();
    const input = updateInquiryStatusSchema.parse(body);

    const item = await prisma.$transaction(async (tx) => {
      const updated = await tx.contactInquiry.update({
        where: { id },
        data: {
          status: input.status,
          adminNotes: input.adminNotes ?? undefined,
        },
      });
      await recordAdminAudit(tx, {
        actorId: admin.user.id,
        action: "INQUIRY_STATUS_UPDATED",
        targetType: "contact_inquiry",
        targetId: id,
        metadata: { status: input.status },
      });
      return updated;
    });

    return apiOk({ item }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
