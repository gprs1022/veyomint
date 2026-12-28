import { unstable_cache } from "next/cache";
import { PublishStatus, StudioType } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  brandSettingsSchema,
  caseStudySchema,
  contactSettingsSchema,
  creativeShowcaseSchema,
  marketingTrustSchema,
  type MarketingStudioFilter,
  privacyPolicySchema,
  productFaqSchema,
  socialLinksSchema,
  stringArraySchema,
  teamAchievementsSchema,
  teamExperienceSchema,
} from "@/modules/cms/cms.types";
import {
  resolveActiveAvailabilityLabel,
  technologyStudioSettingSchema,
} from "@/modules/technology/technology-availability";

const hasDatabase = () => Boolean(process.env.DATABASE_URL);

export const getBrandAndContactSettings = unstable_cache(
  async () => {
    if (!hasDatabase()) {
      return {
        brand: brandSettingsSchema.parse({}),
        contact: contactSettingsSchema.parse({}),
      };
    }

    const rows = await prisma.siteSetting.findMany({
      where: { key: { in: ["brand", "contact"] } },
      select: { key: true, value: true },
    });

    const map = new Map(rows.map((row) => [row.key, row.value]));
    return {
      brand: brandSettingsSchema.parse(map.get("brand") ?? {}),
      contact: contactSettingsSchema.parse(map.get("contact") ?? {}),
    };
  },
  ["cms-settings"],
  { tags: ["cms:settings", "cms:home"], revalidate: 300 },
);

function studioMatches(filter: MarketingStudioFilter, studio?: "TECHNOLOGY" | "CREATIVE") {
  if (!studio) return true;
  return filter === "BOTH" || filter === studio;
}

export type PublishedMarketingTrust = {
  clientLogos: ReturnType<typeof marketingTrustSchema.parse>["clientLogos"];
  metrics: ReturnType<typeof marketingTrustSchema.parse>["metrics"];
  testimonials: ReturnType<typeof marketingTrustSchema.parse>["testimonials"];
};

export function selectPublishedMarketingTrust(
  data: ReturnType<typeof marketingTrustSchema.parse>,
  studio?: "TECHNOLOGY" | "CREATIVE",
): PublishedMarketingTrust {
  const published = PublishStatus.PUBLISHED;
  const byOrder = <T extends { displayOrder: number }>(a: T, b: T) => a.displayOrder - b.displayOrder;

  return {
    clientLogos: data.clientLogos
      .filter((row) => row.status === published && studioMatches(row.studio, studio))
      .sort(byOrder),
    metrics: data.metrics
      .filter((row) => row.status === published && studioMatches(row.studio, studio))
      .sort(byOrder),
    testimonials: data.testimonials
      .filter((row) => row.status === published && studioMatches(row.studio, studio))
      .sort(byOrder),
  };
}

export const getMarketingTrustSettings = unstable_cache(
  async () => {
    if (!hasDatabase()) {
      return marketingTrustSchema.parse({});
    }
    const row = await prisma.siteSetting.findUnique({
      where: { key: "marketing_trust" },
      select: { value: true },
    });
    return marketingTrustSchema.parse(row?.value ?? {});
  },
  ["cms-marketing-trust"],
  { tags: ["cms:settings", "cms:home", "cms:marketing"], revalidate: 300 },
);

export const getTechnologyStudioSettings = unstable_cache(
  async () => {
    if (!hasDatabase()) {
      return { availabilityLabel: null as string | null };
    }
    const row = await prisma.siteSetting.findUnique({
      where: { key: "technology_studio" },
      select: { value: true },
    });
    const parsed = technologyStudioSettingSchema.parse(row?.value ?? {});
    return { availabilityLabel: resolveActiveAvailabilityLabel(parsed) };
  },
  ["cms-technology-studio"],
  { tags: ["cms:settings", "cms:marketing"], revalidate: 300 },
);

export const getCreativeShowcaseSettings = unstable_cache(
  async () => {
    if (!hasDatabase()) {
      return creativeShowcaseSchema.parse({});
    }
    const row = await prisma.siteSetting.findUnique({
      where: { key: "creative_showcase" },
      select: { value: true },
    });
    return creativeShowcaseSchema.parse(row?.value ?? {});
  },
  ["cms-creative-showcase"],
  { tags: ["cms:settings", "cms:projects"], revalidate: 300 },
);

export const getPublishedServices = unstable_cache(
  async (studio?: StudioType) => {
    if (!hasDatabase()) return [];
    const rows = await prisma.service.findMany({
      where: {
        status: PublishStatus.PUBLISHED,
        ...(studio ? { studio } : {}),
      },
      orderBy: { sortOrder: "asc" },
      take: 50,
      select: {
        id: true,
        slug: true,
        studio: true,
        title: true,
        shortDesc: true,
        fullDesc: true,
        targetAudience: true,
        typicalProblem: true,
        deliverables: true,
        toolsAndTech: true,
        iconName: true,
        badge: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        noIndex: true,
      },
    });

    return rows.map((row) => ({
      ...row,
      deliverables: stringArraySchema.parse(row.deliverables),
      toolsAndTech: stringArraySchema.parse(row.toolsAndTech),
    }));
  },
  ["cms-services"],
  { tags: ["cms:services", "cms:home"], revalidate: 300 },
);

export const getPublishedServiceBySlug = unstable_cache(
  async (slug: string) => {
    if (!hasDatabase()) return null;
    const row = await prisma.service.findFirst({
      where: { slug, status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        slug: true,
        studio: true,
        title: true,
        shortDesc: true,
        fullDesc: true,
        targetAudience: true,
        typicalProblem: true,
        deliverables: true,
        toolsAndTech: true,
        iconName: true,
        badge: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        noIndex: true,
      },
    });
    if (!row) return null;
    return {
      ...row,
      deliverables: stringArraySchema.parse(row.deliverables),
      toolsAndTech: stringArraySchema.parse(row.toolsAndTech),
    };
  },
  ["cms-service-by-slug"],
  { tags: ["cms:services"], revalidate: 300 },
);

/** Slim nav list — cached separately from full product catalog reads. */
export const getHeaderNavProducts = unstable_cache(
  async () => {
    if (!hasDatabase()) return [];
    return prisma.product.findMany({
      where: { status: PublishStatus.PUBLISHED },
      orderBy: { sortOrder: "asc" },
      take: 4,
      select: { slug: true, name: true },
    });
  },
  ["cms-header-nav-products"],
  { tags: ["cms:products", "cms:home"], revalidate: 300 },
);

export const getPublishedProducts = unstable_cache(
  async (category?: string) => {
    if (!hasDatabase()) return [];
    const rows = await prisma.product.findMany({
      where: {
        status: PublishStatus.PUBLISHED,
        ...(category && category !== "all" ? { category } : {}),
      },
      orderBy: { sortOrder: "asc" },
      take: 50,
      select: {
        id: true,
        slug: true,
        name: true,
        packageName: true,
        tagline: true,
        shortDescription: true,
        category: true,
        productStatus: true,
        platforms: true,
        iconUrl: true,
        featureGraphic: true,
        screenshots: true,
        playStoreUrl: true,
        appStoreUrl: true,
        webAppUrl: true,
        version: true,
      },
    });

    return rows.map((row) => ({
      ...row,
      platforms: stringArraySchema.parse(row.platforms),
      screenshots: stringArraySchema.parse(row.screenshots),
    }));
  },
  ["cms-products"],
  { tags: ["cms:products", "cms:home"], revalidate: 300 },
);

export const getPublishedProductBySlug = unstable_cache(
  async (slug: string) => {
    if (!hasDatabase()) return null;
    const row = await prisma.product.findFirst({
      where: { slug, status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        slug: true,
        name: true,
        packageName: true,
        tagline: true,
        shortDescription: true,
        description: true,
        category: true,
        productStatus: true,
        platforms: true,
        iconUrl: true,
        screenshots: true,
        featureGraphic: true,
        playStoreUrl: true,
        appStoreUrl: true,
        webAppUrl: true,
        version: true,
        features: true,
        privacyPolicy: true,
        faqs: true,
        supportEmail: true,
        updatedAt: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        noIndex: true,
      },
    });
    if (!row) return null;

    return {
      ...row,
      platforms: stringArraySchema.parse(row.platforms),
      screenshots: stringArraySchema.parse(row.screenshots),
      features: stringArraySchema.parse(row.features),
      privacyPolicy: privacyPolicySchema.parse(row.privacyPolicy),
      faqs: productFaqSchema.parse(row.faqs),
    };
  },
  ["cms-product-by-slug"],
  { tags: ["cms:products"], revalidate: 300 },
);

export const getPublishedProjects = unstable_cache(
  async (options?: { category?: string; featuredOnly?: boolean }) => {
    if (!hasDatabase()) return [];
    const rows = await prisma.project.findMany({
      where: {
        status: PublishStatus.PUBLISHED,
        ...(options?.category ? { category: options.category } : {}),
        ...(options?.featuredOnly ? { featured: true } : {}),
      },
      orderBy: { sortOrder: "asc" },
      take: 50,
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        studio: true,
        attribution: true,
        headline: true,
        summary: true,
        featured: true,
        platforms: true,
        technologies: true,
        year: true,
        coverImageUrl: true,
        caseStudy: true,
        publicUrl: true,
        demoVideoUrl: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        noIndex: true,
      },
    });

    return rows.map((row) => ({
      ...row,
      platforms: stringArraySchema.parse(row.platforms),
      technologies: stringArraySchema.parse(row.technologies),
      caseStudy: caseStudySchema.parse(row.caseStudy),
    }));
  },
  ["cms-projects"],
  { tags: ["cms:projects", "cms:home"], revalidate: 300 },
);

export const getPublishedProjectBySlug = unstable_cache(
  async (slug: string) => {
    if (!hasDatabase()) return null;
    const row = await prisma.project.findFirst({
      where: { slug, status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        studio: true,
        attribution: true,
        headline: true,
        summary: true,
        platforms: true,
        technologies: true,
        year: true,
        coverImageUrl: true,
        caseStudy: true,
        publicUrl: true,
        demoVideoUrl: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        noIndex: true,
      },
    });
    if (!row) return null;

    return {
      ...row,
      platforms: stringArraySchema.parse(row.platforms),
      technologies: stringArraySchema.parse(row.technologies),
      caseStudy: caseStudySchema.parse(row.caseStudy),
    };
  },
  ["cms-project-by-slug"],
  { tags: ["cms:projects"], revalidate: 300 },
);

export const getPublishedTeamMembers = unstable_cache(
  async () => {
    if (!hasDatabase()) return [];
    const rows = await prisma.teamMember.findMany({
      where: { status: PublishStatus.PUBLISHED },
      orderBy: { sortOrder: "asc" },
      take: 50,
      select: {
        id: true,
        slug: true,
        name: true,
        role: true,
        department: true,
        specialization: true,
        location: true,
        bio: true,
        avatarUrl: true,
        capabilities: true,
        socialLinks: true,
        experience: true,
        achievements: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        noIndex: true,
      },
    });

    return rows.map((row) => ({
      ...row,
      capabilities: stringArraySchema.parse(row.capabilities),
      socialLinks: socialLinksSchema.parse(row.socialLinks),
      experience: teamExperienceSchema.parse(row.experience),
      achievements: teamAchievementsSchema.parse(row.achievements),
    }));
  },
  ["cms-team"],
  { tags: ["cms:team"], revalidate: 300 },
);

export const getPublishedTeamMemberBySlug = unstable_cache(
  async (slug: string) => {
    if (!hasDatabase()) return null;
    const row = await prisma.teamMember.findFirst({
      where: { slug, status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        slug: true,
        name: true,
        role: true,
        department: true,
        specialization: true,
        location: true,
        bio: true,
        avatarUrl: true,
        capabilities: true,
        socialLinks: true,
        experience: true,
        achievements: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        noIndex: true,
      },
    });
    if (!row) return null;

    return {
      ...row,
      capabilities: stringArraySchema.parse(row.capabilities),
      socialLinks: socialLinksSchema.parse(row.socialLinks),
      experience: teamExperienceSchema.parse(row.experience),
      achievements: teamAchievementsSchema.parse(row.achievements),
    };
  },
  ["cms-team-by-slug"],
  { tags: ["cms:team"], revalidate: 300 },
);

export const getPublishedBlogPosts = unstable_cache(
  async (category?: string) => {
    if (!hasDatabase()) return [];
    const rows = await prisma.blogPost.findMany({
      where: {
        status: PublishStatus.PUBLISHED,
        ...(category && category !== "all" ? { category } : {}),
      },
      orderBy: { publishedAt: "desc" },
      take: 50,
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        tags: true,
        excerpt: true,
        readingTimeMinutes: true,
        coverImageUrl: true,
        publishedAt: true,
        author: { select: { name: true } },
      },
    });

    return rows.map((row) => ({
      ...row,
      tags: stringArraySchema.parse(row.tags),
    }));
  },
  ["cms-blog"],
  { tags: ["cms:blog"], revalidate: 300 },
);

export const getPublishedBlogPostBySlug = unstable_cache(
  async (slug: string) => {
    if (!hasDatabase()) return null;
    const row = await prisma.blogPost.findFirst({
      where: { slug, status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        tags: true,
        excerpt: true,
        contentMarkdown: true,
        readingTimeMinutes: true,
        coverImageUrl: true,
        publishedAt: true,
        updatedAt: true,
        author: { select: { name: true } },
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        noIndex: true,
      },
    });
    if (!row) return null;

    return {
      ...row,
      tags: stringArraySchema.parse(row.tags),
    };
  },
  ["cms-blog-by-slug"],
  { tags: ["cms:blog"], revalidate: 300 },
);

export const getPublishedJobPostings = unstable_cache(
  async () => {
    if (!hasDatabase()) return [];
    return prisma.jobPosting.findMany({
      where: { status: PublishStatus.PUBLISHED },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        slug: true,
        title: true,
        department: true,
        locationType: true,
        employmentType: true,
        createdAt: true,
      },
    });
  },
  ["cms-careers"],
  { tags: ["cms:careers"], revalidate: 300 },
);

export const getPublishedJobBySlug = unstable_cache(
  async (slug: string) => {
    if (!hasDatabase()) return null;
    return prisma.jobPosting.findFirst({
      where: { slug, status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        slug: true,
        title: true,
        department: true,
        locationType: true,
        employmentType: true,
        descriptionMd: true,
        createdAt: true,
      },
    });
  },
  ["cms-career-by-slug"],
  { tags: ["cms:careers"], revalidate: 300 },
);

export const getPublishedFaqs = unstable_cache(
  async (scope?: string) => {
    if (!hasDatabase()) return [];
    return prisma.faq.findMany({
      where: {
        status: PublishStatus.PUBLISHED,
        ...(scope && scope !== "all" ? { scope } : {}),
      },
      orderBy: { sortOrder: "asc" },
      take: 100,
      select: {
        id: true,
        scope: true,
        question: true,
        answer: true,
      },
    });
  },
  ["cms-faqs"],
  { tags: ["cms:faqs"], revalidate: 300 },
);

export const getFeaturedCoursesPreview = unstable_cache(
  async () => {
    if (!hasDatabase()) return [];
    return prisma.course.findMany({
      where: { status: PublishStatus.PUBLISHED },
      orderBy: { sortOrder: "asc" },
      take: 3,
      select: {
        id: true,
        slug: true,
        title: true,
        subtitle: true,
        level: true,
        thumbnailUrl: true,
        priceMinor: true,
        currency: true,
        durationLabel: true,
        scheduleSummary: true,
      },
    });
  },
  ["cms-home-courses"],
  { tags: ["academy:courses", "cms:home"], revalidate: 300 },
);

export async function getPublishedSitemapSlugs() {
  if (!hasDatabase()) {
    return {
      services: [] as string[],
      products: [] as string[],
      projects: [] as string[],
      blogPosts: [] as string[],
      teamMembers: [] as string[],
      courses: [] as string[],
      locations: [] as string[],
    };
  }

  const [services, products, projects, blogPosts, teamMembers, courses, locations] = await Promise.all([
    prisma.service.findMany({
      where: { status: PublishStatus.PUBLISHED, noIndex: false },
      select: { slug: true },
      take: 100,
    }),
    prisma.product.findMany({
      where: { status: PublishStatus.PUBLISHED, noIndex: false },
      select: { slug: true },
      take: 100,
    }),
    prisma.project.findMany({
      where: { status: PublishStatus.PUBLISHED, noIndex: false },
      select: { slug: true },
      take: 100,
    }),
    prisma.blogPost.findMany({
      where: { status: PublishStatus.PUBLISHED, noIndex: false },
      select: { slug: true },
      take: 100,
    }),
    prisma.teamMember.findMany({
      where: { status: PublishStatus.PUBLISHED, noIndex: false },
      select: { slug: true },
      take: 100,
    }),
    prisma.course.findMany({
      where: { status: PublishStatus.PUBLISHED, noIndex: false },
      select: { slug: true },
      take: 100,
    }),
    prisma.locationPage.findMany({
      where: { isPublished: true, noIndex: false },
      select: { slug: true },
      take: 100,
    }),
  ]);

  return {
    services: services.map((s) => s.slug),
    products: products.map((p) => p.slug),
    projects: projects.map((p) => p.slug),
    blogPosts: blogPosts.map((b) => b.slug),
    teamMembers: teamMembers.map((t) => t.slug),
    courses: courses.map((c) => c.slug),
    locations: locations.map((l) => l.slug),
  };
}
