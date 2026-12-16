import { revalidateTag } from "next/cache";
import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { getSuperAdminSeoWorkspaceData } from "@/modules/seo/seo.repo";
import { buildSeoHealthReport } from "@/modules/seo/seo.service";
import {
  locationPageInputSchema,
  redirectRuleInputSchema,
  seoDefaultsSettingSchema,
} from "@/modules/seo/seo.schema";

export const dynamic = "force-dynamic";

const createActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("location"),
    data: locationPageInputSchema,
  }),
  z.object({
    action: z.literal("redirect"),
    data: redirectRuleInputSchema,
  }),
  z.object({
    action: z.literal("defaults"),
    data: seoDefaultsSettingSchema,
  }),
]);

function revalidateSeoTags() {
  revalidateTag("cms:seo");
  revalidateTag("cms:locations");
  revalidateTag("cms:settings");
  revalidateTag("cms:services");
  revalidateTag("cms:products");
  revalidateTag("cms:projects");
  revalidateTag("cms:blog");
  revalidateTag("cms:team");
  revalidateTag("academy:courses");
}

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireSuperAdmin();
    const workspace = await getSuperAdminSeoWorkspaceData();
    const healthIssues = buildSeoHealthReport(
      [
        ...workspace.entities.map((e) => ({
          entityType: e.entityType,
          path: e.path,
          label: e.label,
          isPublished: e.isPublished,
          effectiveTitle: e.seoTitle ?? e.fallbackTitle,
          effectiveDescription: e.metaDescription ?? e.fallbackDescription,
          effectiveImageUrl: e.ogImageUrl ?? e.imageUrl,
          noIndex: e.noIndex,
        })),
        ...workspace.locations.map((l) => ({
          entityType: "location" as const,
          path: `/locations/${l.slug}`,
          label: l.city,
          isPublished: l.isPublished,
          effectiveTitle: l.seoTitle,
          effectiveDescription: l.metaDescription,
          effectiveImageUrl: l.ogImageUrl,
          noIndex: l.noIndex,
        })),
      ],
      workspace.redirects,
    );

    return apiOk({ ...workspace, healthIssues }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireSuperAdmin();
    const payload = createActionSchema.parse(await req.json());

    if (payload.action === "location") {
      const d = payload.data;
      const created = await prisma.locationPage.create({
        data: {
          slug: d.slug,
          city: d.city,
          region: d.region,
          seoTitle: d.seoTitle,
          metaDescription: d.metaDescription,
          h1: d.h1,
          heroSummary: d.heroSummary,
          bodyMarkdown: d.bodyMarkdown,
          serviceSlugs: d.serviceSlugs,
          faqsJson: d.faqs,
          canonicalUrl: d.canonicalUrl || null,
          ogImageUrl: d.ogImageUrl || null,
          focusKeyword: d.focusKeyword || null,
          noIndex: d.noIndex,
          isPublished: d.isPublished,
          sortOrder: d.sortOrder,
        },
      });
      await prisma.adminAuditLog.create({
        data: {
          actorId: admin.user.id,
          action: "seo.location.create",
          targetType: "location_page",
          targetId: created.id,
          metadata: { slug: created.slug, city: created.city },
        },
      });
      revalidateSeoTags();
      return apiOk({ location: created }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
    }

    if (payload.action === "redirect") {
      const d = payload.data;
      const created = await prisma.redirectRule.create({
        data: {
          fromPath: d.fromPath,
          toPath: d.toPath,
          statusCode: d.statusCode,
          isActive: d.isActive,
        },
      });
      await prisma.adminAuditLog.create({
        data: {
          actorId: admin.user.id,
          action: "seo.redirect.create",
          targetType: "redirect_rule",
          targetId: created.id,
          metadata: { fromPath: created.fromPath, toPath: created.toPath },
        },
      });
      revalidateSeoTags();
      return apiOk({ redirect: created }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
    }

    const updated = await prisma.siteSetting.upsert({
      where: { key: "seo_defaults" },
      create: {
        key: "seo_defaults",
        value: payload.data,
        updatedById: admin.user.id,
      },
      update: {
        value: payload.data,
        updatedById: admin.user.id,
      },
    });
    await prisma.adminAuditLog.create({
      data: {
        actorId: admin.user.id,
        action: "seo.defaults.update",
        targetType: "site_setting",
        targetId: updated.id,
      },
    });
    revalidateSeoTags();
    return apiOk({ defaults: payload.data }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
