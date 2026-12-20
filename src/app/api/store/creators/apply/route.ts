import { PlatformCapability } from "@prisma/client";
import { NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { apiOk, getClientIp, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { applyForCapability } from "@/modules/account/capabilities.service";
import { tryDispatchOutboxJobNow } from "@/modules/cms/outbox.service";

export const dynamic = "force-dynamic";

const creatorApplySchema = z.object({
  roleType: z.enum(["voice_artist", "script_writer"]),
  name: z.string().trim().min(2, "Full name is required").max(80),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  phone: z.string().trim().min(8, "WhatsApp / phone number is required").max(20),
  languages: z.string().trim().min(2, "Specify at least one language").max(200),
  stylesOrGenres: z.string().trim().min(2, "Specify your styles or genres").max(240),
  expectedRate: z.string().trim().min(1, "Enter your expected rate").max(80),
  sampleUrl: z
    .string()
    .trim()
    .url("Enter a valid sample URL (Google Drive, YouTube, SoundCloud, etc.)")
    .refine((u) => u.startsWith("https://") || u.startsWith("http://"), "URL must start with https:// or http://"),
  portfolioUrl: z.string().trim().max(300).optional().or(z.literal("")),
  bio: z.string().trim().min(10, "Tell us briefly about your experience").max(1500),
  website: z.string().optional(), // honeypot
});

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    enforceRateLimit({
      key: `store:creator-apply:${getClientIp(req)}`,
      limit: 5,
      windowMs: 10 * 60_000,
    });

    const body = await req.json();
    const input = creatorApplySchema.parse(body);

    if (input.website && input.website.trim().length > 0) {
      return apiOk({ applicationId: "accepted" }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
    }

    const roleLabel = input.roleType === "voice_artist" ? "Voice-Over Artist" : "Script Writer";
    const summaryMessage = [
      `Creator Application: ${roleLabel}`,
      `Languages: ${input.languages}`,
      `Styles / Genres: ${input.stylesOrGenres}`,
      `Expected Rate: ${input.expectedRate}`,
      `Sample Link: ${input.sampleUrl}`,
      input.portfolioUrl ? `Portfolio / Channel: ${input.portfolioUrl}` : null,
      "",
      input.bio,
    ]
      .filter(Boolean)
      .join("\n");

    const session = await getCurrentSession();
    const capability =
      input.roleType === "voice_artist"
        ? PlatformCapability.VOICE_ARTIST
        : PlatformCapability.SCRIPT_WRITER;

    const created = await prisma.$transaction(async (tx) => {
      const inquiry = await tx.contactInquiry.create({
        data: {
          userId: session?.user.id ?? null,
          name: input.name,
          email: input.email,
          phone: input.phone,
          inquiryType: input.roleType === "voice_artist" ? "voice_artist_application" : "script_writer_application",
          budgetTier: input.expectedRate,
          message: summaryMessage,
          metadata: {
            source: "store_marketplace",
            roleType: input.roleType,
            capability,
            userId: session?.user.id ?? null,
            languages: input.languages,
            stylesOrGenres: input.stylesOrGenres,
            sampleUrl: input.sampleUrl,
            portfolioUrl: input.portfolioUrl || null,
          },
        },
        select: { id: true, createdAt: true },
      });

      const outboxJob = await tx.outboxJob.create({
        data: {
          jobType: "SEND_INQUIRY_ALERT",
          payload: {
            inquiryId: inquiry.id,
            name: input.name,
            email: input.email,
            inquiryType: `${roleLabel} Application`,
            budgetTier: input.expectedRate,
            metadata: { roleType: input.roleType, sampleUrl: input.sampleUrl },
          },
        },
        select: { id: true },
      });

      return { inquiry, outboxJobId: outboxJob.id };
    });

    await tryDispatchOutboxJobNow(created.outboxJobId);

    if (session?.user.id) {
      try {
        await applyForCapability(session.user.id, capability, {
          source: "creator_form",
          inquiryId: created.inquiry.id,
          sampleUrl: input.sampleUrl,
        });
      } catch {
        // Already pending/active from a prior application; inquiry still recorded.
      }
    }

    return apiOk(
      { applicationId: created.inquiry.id, createdAt: created.inquiry.createdAt.toISOString() },
      { status: 201, headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
