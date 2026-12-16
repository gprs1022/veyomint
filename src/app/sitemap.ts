import type { MetadataRoute } from "next";
import { getPublishedSitemapSlugs } from "@/modules/cms/cms.repo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://veyomint.com";
  const staticPaths = [
    "",
    "/services",
    "/services/technology",
    "/services/creative",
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
    "/contact",
  ];

  let dynamicPaths: string[] = [];
  try {
    const slugs = await getPublishedSitemapSlugs();
    dynamicPaths = [
      ...slugs.services.map((s) => `/services/${s}`),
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
    priority: route === "" ? 1 : 0.7,
  }));
}
