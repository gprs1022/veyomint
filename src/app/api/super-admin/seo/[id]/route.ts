import { revalidateTag } from "next/cache";
import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth/guards";
import {
  apiOk,
  handleApiError,
  PRIVATE_NO_STORE_HEADERS,
  ValidationError,
} from "@/lib/http";
import {
  entitySeoUpdateSchema,
  locationPageInputSchema,
} from "@/modules/seo/seo.schema";

export const dynamic = "force-dynamic";

const patchActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("entity"),
    data: entitySeoUpdateSchema.omit({ id: true }),
  }),
  z.object({
    action: z.literal("location"),
    data: locationPageInputSchema.partial(),
  }),
  z.object({
    action: z.literal("redirect"),
    data: z.object({
      fromPath: z.string().trim().min(2).max(300).optional(),
      toPath: z.string().trim().min(1).max(500).optional(),
      statusCode: z
        .number()
        .int()
        .refine((c) => [301, 302, 307, 308].includes(c), {
          message: "Status code must be 301, 302, 307, or 308",
        })
        .optional(),
      isActive: z.boolean().optional(),
    }),
  }),
]);

function revalidateSeoTags() {
  revalidateTag("cms:seo");
  revalidateTag("cms:locations");
  revalidateTag("cms:services");
  revalidateTag("cms:products");
  revalidateTag("cms:projects");
  revalidateTag("cms:blog");
  revalidateTag("cms:team");
  revalidateTag("academy:courses");
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireSuperAdmin();
    const { id } = await context.params;
    const payload = patchActionSchema.parse(await req.json());

    if (payload.action === "entity") {
      const seoFields = {
        seoTitle: payload.data.seoTitle || null,
        metaDescription: payload.data.metaDescription || null,
        canonicalUrl: payload.data.canonicalUrl || null,
        ogImageUrl: payload.data.ogImageUrl || null,
        focusKeyword: payload.data.focusKeyword || null,
        noIndex: payload.data.noIndex,
      };

      switch (payload.data.entityType) {
        case "service":
          await prisma.service.update({ where: { id }, data: seoFields });
          break;
        case "product":
          await prisma.product.update({ where: { id }, data: seoFields });
          break;
        case "project":
          await prisma.project.update({ where: { id }, data: seoFields });
          break;
        case "blog":
          await prisma.blogPost.update({ where: { id }, data: seoFields });
          break;
        case "course":
          await prisma.course.update({ where: { id }, data: seoFields });
          break;
        case "team":
          await prisma.teamMember.update({ where: { id }, data: seoFields });
          break;
      }

      await prisma.adminAuditLog.create({
        data: {
          actorId: admin.user.id,
          action: "seo.entity.update",
          targetType: payload.data.entityType,
          targetId: id,
          metadata: seoFields,
        },
      });
      revalidateSeoTags();
      return apiOk({ updated: true }, { headers: PRIVATE_NO_STORE_HEADERS });
    }

    if (payload.action === "location") {
      const d = payload.data;
      const updated = await prisma.locationPage.update({
        where: { id },
        data: {
          ...(d.slug !== undefined ? { slug: d.slug } : {}),
          ...(d.city !== undefined ? { city: d.city } : {}),
          ...(d.region !== undefined ? { region: d.region } : {}),
          ...(d.seoTitle !== undefined ? { seoTitle: d.seoTitle } : {}),
          ...(d.metaDescription !== undefined ? { metaDescription: d.metaDescription } : {}),
          ...(d.h1 !== undefined ? { h1: d.h1 } : {}),
          ...(d.heroSummary !== undefined ? { heroSummary: d.heroSummary } : {}),
          ...(d.bodyMarkdown !== undefined ? { bodyMarkdown: d.bodyMarkdown } : {}),
          ...(d.serviceSlugs !== undefined ? { serviceSlugs: d.serviceSlugs } : {}),
          ...(d.faqs !== undefined ? { faqsJson: d.faqs } : {}),
          ...(d.canonicalUrl !== undefined ? { canonicalUrl: d.canonicalUrl || null } : {}),
          ...(d.ogImageUrl !== undefined ? { ogImageUrl: d.ogImageUrl || null } : {}),
          ...(d.focusKeyword !== undefined ? { focusKeyword: d.focusKeyword || null } : {}),
          ...(d.noIndex !== undefined ? { noIndex: d.noIndex } : {}),
          ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
          ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
        },
      });
      revalidateSeoTags();
      return apiOk({ location: updated }, { headers: PRIVATE_NO_STORE_HEADERS });
    }

    const updated = await prisma.redirectRule.update({
      where: { id },
      data: payload.data,
    });
    revalidateSeoTags();
    return apiOk({ redirect: updated }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireSuperAdmin();
    const { id } = await context.params;
    const type = req.nextUrl.searchParams.get("type");

    if (type === "location") {
      await prisma.locationPage.delete({ where: { id } });
      await prisma.adminAuditLog.create({
        data: {
          actorId: admin.user.id,
          action: "seo.location.delete",
          targetType: "location_page",
          targetId: id,
        },
      });
      revalidateSeoTags();
      return apiOk({ deleted: true }, { headers: PRIVATE_NO_STORE_HEADERS });
    }

    if (type === "redirect") {
      await prisma.redirectRule.delete({ where: { id } });
      await prisma.adminAuditLog.create({
        data: {
          actorId: admin.user.id,
          action: "seo.redirect.delete",
          targetType: "redirect_rule",
          targetId: id,
        },
      });
      revalidateSeoTags();
      return apiOk({ deleted: true }, { headers: PRIVATE_NO_STORE_HEADERS });
    }

    throw new ValidationError("Specify ?type=location or ?type=redirect");
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
