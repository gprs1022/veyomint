import { describe, expect, it } from "vitest";
import { pickTechProjects } from "@/components/services/TechnologyFeaturedCaseStudies";

const base = {
  id: "1",
  slug: "a",
  title: "A",
  category: "apps",
  studio: "TECHNOLOGY" as const,
  attribution: "",
  headline: "",
  summary: "",
  featured: false,
  platforms: [],
  technologies: [],
  year: "2024",
  coverImageUrl: "/banner.png",
  caseStudy: {},
  publicUrl: null,
  demoVideoUrl: null,
  seoTitle: null,
  metaDescription: null,
  canonicalUrl: null,
  ogImageUrl: null,
  noIndex: false,
};

describe("pickTechProjects", () => {
  it("keeps technology apps/websites, prefers featured, caps at 4", () => {
    const projects = [
      { ...base, id: "1", slug: "w", category: "websites", featured: false, title: "W" },
      { ...base, id: "2", slug: "f", featured: true, title: "Featured App" },
      { ...base, id: "3", slug: "c", category: "animation", studio: "CREATIVE" as const, title: "Skip" },
      { ...base, id: "4", slug: "b", title: "B App" },
      { ...base, id: "5", slug: "e", title: "E App" },
      { ...base, id: "6", slug: "d", title: "D App" },
      { ...base, id: "7", slug: "g", title: "G App" },
    ];
    const picked = pickTechProjects(projects);
    expect(picked.map((p) => p.slug)).toEqual(["f", "b", "d", "e"]);
    expect(picked.every((p) => p.studio === "TECHNOLOGY")).toBe(true);
  });
});