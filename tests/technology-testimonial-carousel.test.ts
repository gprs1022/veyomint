import { describe, expect, it } from "vitest";
import {
  CREATIVE_TESTIMONIAL_SEEDS,
  buildCreativeTestimonialCarousel,
} from "@/modules/marketing/creative-testimonial.seeds";
import { buildHomeTestimonialCarousel } from "@/modules/marketing/home-testimonial.carousel";
import {
  ACADEMY_TESTIMONIAL_SEEDS,
  buildAcademyTestimonialCarousel,
} from "@/modules/marketing/academy-testimonial.seeds";
import type { MarketingTestimonial } from "@/modules/cms/cms.types";
import {
  TECHNOLOGY_TESTIMONIAL_SEEDS,
  buildTechnologyTestimonialCarousel,
} from "@/modules/marketing/technology-testimonial.seeds";

describe("buildTechnologyTestimonialCarousel", () => {
  it("returns four seed slides when CMS is empty", () => {
    const slides = buildTechnologyTestimonialCarousel([]);
    expect(slides).toHaveLength(4);
    expect(slides.map((s) => s.id)).toEqual(TECHNOLOGY_TESTIMONIAL_SEEDS.map((s) => s.id));
  });

  it("merges published rows without duplicating names", () => {
    const seed = TECHNOLOGY_TESTIMONIAL_SEEDS[0];
    expect(seed).toBeDefined();
    const published: MarketingTestimonial[] = [{ ...(seed as MarketingTestimonial), id: "cms-1" }];
    const slides = buildTechnologyTestimonialCarousel(published);
    expect(slides).toHaveLength(4);
    expect(slides.filter((s) => s.clientName === "Riya Mehta")).toHaveLength(1);
  });
});

describe("buildCreativeTestimonialCarousel", () => {
  it("returns four creative seed slides when CMS is empty", () => {
    const slides = buildCreativeTestimonialCarousel([]);
    expect(slides).toHaveLength(4);
    expect(slides[0]?.studio).toBe("CREATIVE");
    expect(slides.map((s) => s.id)).toEqual(CREATIVE_TESTIMONIAL_SEEDS.map((s) => s.id));
  });
});

describe("buildHomeTestimonialCarousel", () => {
  it("returns four slides from combined seeds when CMS is empty", () => {
    const slides = buildHomeTestimonialCarousel([]);
    expect(slides).toHaveLength(4);
    expect(slides[0]?.id).toBe(TECHNOLOGY_TESTIMONIAL_SEEDS[0]?.id);
  });
});

describe("buildAcademyTestimonialCarousel", () => {
  it("returns four academy seed slides when CMS is empty", () => {
    const slides = buildAcademyTestimonialCarousel([]);
    expect(slides).toHaveLength(4);
    expect(slides.map((s) => s.id)).toEqual(ACADEMY_TESTIMONIAL_SEEDS.map((s) => s.id));
  });
});