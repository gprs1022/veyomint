import { unstable_cache } from "next/cache";
import { PublishStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { stringArraySchema } from "@/modules/cms/cms.types";
import {
  locationFaqItemSchema,
  seoDefaultsSettingSchema,
  type SeoEntityType,
} from "@/modules/seo/seo.schema";
import { resolveAcademyCourseThumbnail } from "@/modules/academy/academy-course.marketing";

const hasDatabase = () => Boolean(process.env.DATABASE_URL);
const locationFaqsArraySchema = z.array(locationFaqItemSchema).catch([]);

export const getPublishedLocations = unstable_cache(
  async () => {
    if (!hasDatabase()) return [];
    const rows = await prisma.locationPage.findMany({
      where: { isPublished: true, noIndex: false },
      orderBy: [{ sortOrder: "asc" }, { city: "asc" }],
      take: 100,
      select: {
        id: true,
        slug: true,
        city: true,
        region: true,
        h1: true,
        heroSummary: true,
        focusKeyword: true,
      },
    });
    return rows;
  },
  ["seo-locations"],
  { tags: ["cms:locations", "cms:seo"], revalidate: 300 },
);

export const getPublishedLocationBySlug = unstable_cache(
  async (slug: string) => {
    if (!hasDatabase()) return null;
    const row = await prisma.locationPage.findFirst({
      where: { slug, isPublished: true },
    });
    if (!row) return null;
    return {
      ...row,
      serviceSlugs: stringArraySchema.parse(row.serviceSlugs),
      faqs: locationFaqsArraySchema.parse(row.faqsJson),
    };
  },
  ["seo-location-by-slug"],
  { tags: ["cms:locations", "cms:seo"], revalidate: 300 },
);

export const getSeoDefaultsSetting = unstable_cache(
  async () => {
    if (!hasDatabase()) return seoDefaultsSettingSchema.parse({});
    const row = await prisma.siteSetting.findUnique({
      where: { key: "seo_defaults" },
      select: { value: true },
    });
    return seoDefaultsSettingSchema.parse(row?.value ?? {});
  },
  ["seo-defaults"],
  { tags: ["cms:seo", "cms:settings"], revalidate: 300 },
);

export async function getPublishedLocationSlugs(): Promise<string[]> {
  if (!hasDatabase()) return [];
  const rows = await prisma.locationPage.findMany({
    where: { isPublished: true, noIndex: false },
    select: { slug: true },
    take: 100,
  });
  return rows.map((r) => r.slug);
}

export async function getActiveRedirectForPath(pathname: string) {
  if (!hasDatabase()) return null;
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return prisma.redirectRule.findFirst({
    where: { fromPath: normalized, isActive: true },
    select: { toPath: true, statusCode: true },
  });
}

export async function getSuperAdminSeoWorkspaceData() {
  if (!hasDatabase()) {
    return {
      defaults: seoDefaultsSettingSchema.parse({}),
      locations: [],
      redirects: [],
      entities: [],
    };
  }

  const [
    defaultsRow,
    locations,
    redirects,
    services,
    products,
    projects,
    blogPosts,
    courses,
    teamMembers,
  ] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { key: "seo_defaults" }, select: { value: true } }),
    prisma.locationPage.findMany({ orderBy: [{ sortOrder: "asc" }, { city: "asc" }], take: 100 }),
    prisma.redirectRule.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
    prisma.service.findMany({
      orderBy: { sortOrder: "asc" },
      take: 100,
      select: {
        id: true,
        slug: true,
        title: true,
        shortDesc: true,
        status: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        focusKeyword: true,
        noIndex: true,
      },
    }),
    prisma.product.findMany({
      orderBy: { sortOrder: "asc" },
      take: 100,
      select: {
        id: true,
        slug: true,
        name: true,
        shortDescription: true,
        iconUrl: true,
        status: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        focusKeyword: true,
        noIndex: true,
      },
    }),
    prisma.project.findMany({
      orderBy: { sortOrder: "asc" },
      take: 100,
      select: {
        id: true,
        slug: true,
        title: true,
        headline: true,
        coverImageUrl: true,
        status: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        focusKeyword: true,
        noIndex: true,
      },
    }),
    prisma.blogPost.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        coverImageUrl: true,
        status: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        focusKeyword: true,
        noIndex: true,
      },
    }),
    prisma.course.findMany({
      orderBy: { sortOrder: "asc" },
      take: 100,
      select: {
        id: true,
        slug: true,
        title: true,
        subtitle: true,
        thumbnailUrl: true,
        status: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        focusKeyword: true,
        noIndex: true,
      },
    }),
    prisma.teamMember.findMany({
      orderBy: { sortOrder: "asc" },
      take: 100,
      select: {
        id: true,
        slug: true,
        name: true,
        bio: true,
        avatarUrl: true,
        status: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        focusKeyword: true,
        noIndex: true,
      },
    }),
  ]);

  type AdminSeoEntityRow = {
    entityType: SeoEntityType;
    id: string;
    slug: string;
    path: string;
    label: string;
    fallbackTitle: string;
    fallbackDescription: string;
    imageUrl: string | null;
    isPublished: boolean;
    seoTitle: string | null;
    metaDescription: string | null;
    canonicalUrl: string | null;
    ogImageUrl: string | null;
    focusKeyword: string | null;
    noIndex: boolean;
  };

  const entities: AdminSeoEntityRow[] = [
    ...services.map((s) => ({
      entityType: "service" as const,
      id: s.id,
      slug: s.slug,
      path: `/services/${s.slug}`,
      label: s.title,
      fallbackTitle: s.title,
      fallbackDescription: s.shortDesc,
      imageUrl: null,
      isPublished: s.status === PublishStatus.PUBLISHED,
      seoTitle: s.seoTitle,
      metaDescription: s.metaDescription,
      canonicalUrl: s.canonicalUrl,
      ogImageUrl: s.ogImageUrl,
      focusKeyword: s.focusKeyword,
      noIndex: s.noIndex,
    })),
    ...products.map((p) => ({
      entityType: "product" as const,
      id: p.id,
      slug: p.slug,
      path: `/products/${p.slug}`,
      label: p.name,
      fallbackTitle: p.name,
      fallbackDescription: p.shortDescription,
      imageUrl: p.iconUrl,
      isPublished: p.status === PublishStatus.PUBLISHED,
      seoTitle: p.seoTitle,
      metaDescription: p.metaDescription,
      canonicalUrl: p.canonicalUrl,
      ogImageUrl: p.ogImageUrl,
      focusKeyword: p.focusKeyword,
      noIndex: p.noIndex,
    })),
    ...projects.map((p) => ({
      entityType: "project" as const,
      id: p.id,
      slug: p.slug,
      path: `/portfolio/${p.slug}`,
      label: p.title,
      fallbackTitle: p.title,
      fallbackDescription: p.headline,
      imageUrl: p.coverImageUrl,
      isPublished: p.status === PublishStatus.PUBLISHED,
      seoTitle: p.seoTitle,
      metaDescription: p.metaDescription,
      canonicalUrl: p.canonicalUrl,
      ogImageUrl: p.ogImageUrl,
      focusKeyword: p.focusKeyword,
      noIndex: p.noIndex,
    })),
    ...blogPosts.map((b) => ({
      entityType: "blog" as const,
      id: b.id,
      slug: b.slug,
      path: `/blog/${b.slug}`,
      label: b.title,
      fallbackTitle: b.title,
      fallbackDescription: b.excerpt,
      imageUrl: b.coverImageUrl,
      isPublished: b.status === PublishStatus.PUBLISHED,
      seoTitle: b.seoTitle,
      metaDescription: b.metaDescription,
      canonicalUrl: b.canonicalUrl,
      ogImageUrl: b.ogImageUrl,
      focusKeyword: b.focusKeyword,
      noIndex: b.noIndex,
    })),
    ...courses.map((c) => {
      const thumbnail = resolveAcademyCourseThumbnail(c.slug, c.thumbnailUrl, c.ogImageUrl);
      return {
      entityType: "course" as const,
      id: c.id,
      slug: c.slug,
      path: `/academy/courses/${c.slug}`,
      label: c.title,
      fallbackTitle: `${c.title} — Veyomint Academy`,
      fallbackDescription: c.subtitle,
      imageUrl: thumbnail,
      isPublished: c.status === PublishStatus.PUBLISHED,
      seoTitle: c.seoTitle,
      metaDescription: c.metaDescription,
      canonicalUrl: c.canonicalUrl,
      ogImageUrl: c.ogImageUrl ?? thumbnail,
      focusKeyword: c.focusKeyword,
      noIndex: c.noIndex,
    };
    }),
    ...teamMembers.map((t) => ({
      entityType: "team" as const,
      id: t.id,
      slug: t.slug,
      path: `/team/${t.slug}`,
      label: t.name,
      fallbackTitle: t.name,
      fallbackDescription: t.bio.slice(0, 160),
      imageUrl: t.avatarUrl,
      isPublished: t.status === PublishStatus.PUBLISHED,
      seoTitle: t.seoTitle,
      metaDescription: t.metaDescription,
      canonicalUrl: t.canonicalUrl,
      ogImageUrl: t.ogImageUrl,
      focusKeyword: t.focusKeyword,
      noIndex: t.noIndex,
    })),
  ];

  return {
    defaults: seoDefaultsSettingSchema.parse(defaultsRow?.value ?? {}),
    locations: locations.map((l) => ({
      ...l,
      serviceSlugs: stringArraySchema.parse(l.serviceSlugs),
      faqs: locationFaqsArraySchema.parse(l.faqsJson),
      createdAt: l.createdAt.toISOString(),
      updatedAt: l.updatedAt.toISOString(),
    })),
    redirects: redirects.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    })),
    entities,
  };
}
