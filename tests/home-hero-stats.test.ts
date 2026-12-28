import { describe, expect, it } from "vitest";
import { resolveHomeHeroStats } from "@/modules/marketing/home-hero-stats";

describe("resolveHomeHeroStats", () => {
  it("raises counts to marketing floors", () => {
    expect(resolveHomeHeroStats({ projects: 11, products: 4, courses: 2 })).toEqual({
      projects: 28,
      products: 10,
      courses: 6,
    });
  });

  it("keeps higher live CMS counts", () => {
    expect(resolveHomeHeroStats({ projects: 40, products: 12, courses: 8 })).toEqual({
      projects: 40,
      products: 12,
      courses: 8,
    });
  });
});