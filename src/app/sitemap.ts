import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo/metadata";
import { getPublishedSitemapSlugs } from "@/modules/cms/cms.repo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const staticPaths = [
    "",
    "/services",
    "/services/technology",
    "/services/creative",
    "/locations",
    "/products",
    "/portfolio",
    "/portfolio/apps",
    "/portfolio/websites",
    "/portfolio/animation",
    "/about",
    "/team",
    "/blog",
    "/careers",
    "/faqs",
    "/academy",
    "/store",
    "/store/shop",
    "/contact",
    "/privacy",
    "/terms",
  ];

  let dynamicPaths: string[] = [];
  try {
    const slugs = await getPublishedSitemapSlugs();
    dynamicPaths = [
      ...slugs.services.map((s) => `/services/${s}`),
      ...slugs.locations.map((l) => `/locations/${l}`),
      ...slugs.products.flatMap((p) => [
        `/products/${p}`,
        `/products/${p}/privacy`,
        `/products/${p}/support`,
      ]),
      ...slugs.projects.map((p) => `/portfolio/${p}`),
      ...slugs.blogPosts.map((b) => `/blog/${b}`),
      ...slugs.teamMembers.map((t) => `/team/${t}`),
      ...slugs.courses.map((c) => `/academy/courses/${c}`),
    ];
  } catch {
    dynamicPaths = [];
  }

  return [...staticPaths, ...dynamicPaths].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : route.startsWith("/services") || route.startsWith("/locations") ? 0.85 : 0.7,
  }));
}
