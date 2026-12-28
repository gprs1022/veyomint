import { CreatorApplicationRole, CreatorApplicationStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  type CreatorApplyBody,
  creatorApplyBodySchema,
  parseExpectedRateMinor,
  slugifyCreatorName,
} from "@/modules/store/creator-application.schema";

function roleToEnum(role: "voice_artist" | "script_writer"): CreatorApplicationRole {
  return role === "voice_artist" ? CreatorApplicationRole.VOICE_ARTIST : CreatorApplicationRole.SCRIPT_WRITER;
}

export async function createCreatorApplication(
  input: CreatorApplyBody,
  userId: string | null,
) {
  const parsed = creatorApplyBodySchema.parse(input);
  if (parsed.website && parsed.website.trim().length > 0) {
    return { id: "accepted", createdAt: new Date() };
  }

  const media = await prisma.mediaAsset.findUnique({
    where: { slug: parsed.avatarMediaSlug },
    select: { slug: true },
  });
  if (!media) {
    throw new Error("AVATAR_NOT_FOUND");
  }

  return prisma.creatorApplication.create({
    data: {
      roleType: roleToEnum(parsed.roleType),
      name: parsed.name,
      email: parsed.email,
      phone: parsed.phone,
      languages: parsed.languages,
      stylesOrGenres: parsed.stylesOrGenres,
      expectedRate: parsed.expectedRate,
      rateMinor: parseExpectedRateMinor(parsed.expectedRate),
      sampleUrl: parsed.sampleUrl,
      portfolioUrl: parsed.portfolioUrl || null,
      bio: parsed.bio,
      avatarMediaSlug: parsed.avatarMediaSlug,
      userId,
    },
    select: { id: true, createdAt: true },
  });
}

async function uniqueCreatorSlug(tx: Prisma.TransactionClient, base: string): Promise<string> {
  let slug = base;
  let n = 0;
  while (true) {
    const clash =
      (await tx.voiceArtist.findUnique({ where: { slug }, select: { id: true } })) ||
      (await tx.scriptWriter.findUnique({ where: { slug }, select: { id: true } }));
    if (!clash) return slug;
    n += 1;
    slug = `${base}-${n}`;
    if (n > 50) throw new Error("SLUG_EXHAUSTED");
  }
}

export async function publishCreatorApplication(applicationId: string, reviewerUserId: string) {
  return prisma.$transaction(async (tx) => {
    const app = await tx.creatorApplication.findUnique({ where: { id: applicationId } });
    if (!app) throw new Error("NOT_FOUND");
    if (app.status === CreatorApplicationStatus.PUBLISHED) {
      return { applicationId: app.id, alreadyPublished: true as const };
    }
    if (app.status === CreatorApplicationStatus.REJECTED) {
      throw new Error("REJECTED");
    }

    const slug = await uniqueCreatorSlug(tx, slugifyCreatorName(app.name));
    const avatarUrl = `/api/media/${app.avatarMediaSlug}`;
    const rateMinor = app.rateMinor ?? parseExpectedRateMinor(app.expectedRate);
    const langs = app.languages.split(/[,;/]+/).map((s) => s.trim()).filter(Boolean);

    if (app.roleType === CreatorApplicationRole.VOICE_ARTIST) {
      const artist = await tx.voiceArtist.create({
        data: {
          slug,
          name: app.name,
          gender: "Not specified",
          languagesJson: langs.length ? langs : [app.languages],
          stylesJson: [app.stylesOrGenres],
          ratePerMinMinor: rateMinor,
          avatarUrl,
          sampleAudioUrl: app.sampleUrl.startsWith("http") ? app.sampleUrl : null,
          goodFor: app.stylesOrGenres.slice(0, 200),
          isActive: true,
          userId: app.userId,
        },
        select: { id: true, slug: true },
      });
      await tx.creatorApplication.update({
        where: { id: app.id },
        data: {
          status: CreatorApplicationStatus.PUBLISHED,
          reviewedAt: new Date(),
          voiceArtistId: artist.id,
        },
      });
      return {
        applicationId: app.id,
        profileSlug: artist.slug,
        role: "voice_artist" as const,
        reviewerUserId,
      };
    }

    const writer = await tx.scriptWriter.create({
      data: {
        slug,
        name: app.name,
        category: app.stylesOrGenres.slice(0, 120),
        ratePerScriptMinor: rateMinor,
        summary: app.bio.slice(0, 500),
        avatarUrl,
        highlightsJson: langs.length ? langs : [app.languages],
        isActive: true,
        userId: app.userId,
      },
      select: { id: true, slug: true },
    });
    await tx.creatorApplication.update({
      where: { id: app.id },
      data: {
        status: CreatorApplicationStatus.PUBLISHED,
        reviewedAt: new Date(),
        scriptWriterId: writer.id,
      },
    });
    return {
      applicationId: app.id,
      profileSlug: writer.slug,
      role: "script_writer" as const,
      reviewerUserId,
    };
  });
}

export async function rejectCreatorApplication(applicationId: string) {
  return prisma.creatorApplication.updateMany({
    where: { id: applicationId, status: CreatorApplicationStatus.PENDING },
    data: { status: CreatorApplicationStatus.REJECTED, reviewedAt: new Date() },
  });
}