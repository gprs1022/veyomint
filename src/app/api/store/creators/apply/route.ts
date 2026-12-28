import { PlatformCapability } from "@prisma/client";
import { NextRequest } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { apiOk, getClientIp, handleApiError, PRIVATE_NO_STORE_HEADERS, ValidationError } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { applyForCapability } from "@/modules/account/capabilities.service";
import { tryDispatchOutboxJobNow } from "@/modules/cms/outbox.service";
import { creatorApplyBodySchema } from "@/modules/store/creator-application.schema";
import { createCreatorApplication } from "@/modules/store/creator-application.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    enforceRateLimit({
      key: `store:creator-apply:${getClientIp(req)}`,
      limit: 5,
      windowMs: 10 * 60_000,
    });

    const body = await req.json();
    const input = creatorApplyBodySchema.parse(body);
    const session = await getCurrentSession();

    if (input.website && input.website.trim().length > 0) {
      return apiOk({ applicationId: "accepted" }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
    }

    const created = await createCreatorApplication(input, session?.user.id ?? null);

    if (created.id === "accepted") {
      return apiOk({ applicationId: "accepted" }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
    }

    const roleLabel = input.roleType === "voice_artist" ? "Voice-Over Artist" : "Script Writer";

    const outboxJob = await prisma.outboxJob.create({
      data: {
        jobType: "SEND_INQUIRY_ALERT",
        payload: {
          inquiryId: created.id,
          name: input.name,
          contactEmail: input.email,
          email: input.email,
          phone: input.phone,
          inquiryType: `${roleLabel} creator application`,
          budgetTier: input.expectedRate,
          message: input.bio,
          metadata: {
            roleType: input.roleType,
            adminPath: "/admin/cms",
            creatorApplication: true,
            portfolioUrl: input.portfolioUrl ?? null,
            sampleUrl: input.sampleUrl,
            languages: input.languages,
          },
        },
      },
      select: { id: true },
    });
    await tryDispatchOutboxJobNow(outboxJob.id);

    const capability =
      input.roleType === "voice_artist"
        ? PlatformCapability.VOICE_ARTIST
        : PlatformCapability.SCRIPT_WRITER;

    if (session?.user.id) {
      try {
        await applyForCapability(session.user.id, capability, {
          source: "creator_form",
          inquiryId: created.id,
          sampleUrl: input.sampleUrl,
        });
      } catch {
        // Capability may already be pending.
      }
    }

    return apiOk(
      { applicationId: created.id, createdAt: created.createdAt.toISOString() },
      { status: 201, headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    if (err instanceof Error && err.message === "AVATAR_NOT_FOUND") {
      return handleApiError(new ValidationError("Upload a profile photo before submitting."), requestId, PRIVATE_NO_STORE_HEADERS);
    }
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}