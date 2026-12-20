import { NextRequest } from "next/server";
import { z } from "zod";
import { PlatformCapability } from "@prisma/client";
import { requireAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, NotFoundError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { prisma } from "@/lib/db";
import { setCapabilityDecisionByAdmin } from "@/modules/account/capabilities.service";

export const dynamic = "force-dynamic";

const bodySchema = z
  .object({
    decision: z.enum(["APPROVE", "REJECT"]),
    rejectionReason: z.string().trim().max(500).optional(),
  })
  .strict();

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const actor = await requireAdmin();
    const { id: inquiryId } = await ctx.params;
    const body = bodySchema.parse(await req.json());

    const inquiry = await prisma.contactInquiry.findUnique({
      where: { id: z.string().uuid().parse(inquiryId) },
      select: { id: true, metadata: true, userId: true },
    });
    if (!inquiry) {
      throw new NotFoundError("Inquiry not found.");
    }

    const meta = inquiry.metadata as Record<string, unknown>;
    const userId =
      (typeof meta.userId === "string" ? meta.userId : null) ?? inquiry.userId;
    const capRaw = meta.capability;
    if (!userId || typeof capRaw !== "string") {
      throw new NotFoundError("This inquiry is not linked to a role application.");
    }
    const capability = z.nativeEnum(PlatformCapability).parse(capRaw);

    const capabilities = await setCapabilityDecisionByAdmin(
      actor.user.id,
      userId,
      capability,
      body.decision,
      body.rejectionReason,
    );

    return apiOk({ capabilities }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}