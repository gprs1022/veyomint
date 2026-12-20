import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { patchCapabilityDecisionSchema } from "@/modules/account/capabilities.schema";
import { setCapabilityDecisionByAdmin } from "@/modules/account/capabilities.service";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const actor = await requireSuperAdmin();
    const { id } = await ctx.params;
    const targetUserId = z.string().uuid().parse(id);
    const body = await req.json();
    const input = patchCapabilityDecisionSchema.parse(body);
    const capabilities = await setCapabilityDecisionByAdmin(
      actor.user.id,
      targetUserId,
      input.capability,
      input.decision,
      input.rejectionReason,
    );
    return apiOk({ capabilities }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}