import type { MarketingTestimonial } from "@/modules/cms/cms.types";
import { CREATIVE_TESTIMONIAL_SEEDS } from "@/modules/marketing/creative-testimonial.seeds";
import { TECHNOLOGY_TESTIMONIAL_SEEDS } from "@/modules/marketing/technology-testimonial.seeds";
import { buildTestimonialCarousel } from "@/modules/marketing/testimonial-carousel.build";

const HOME_SEEDS = [...TECHNOLOGY_TESTIMONIAL_SEEDS, ...CREATIVE_TESTIMONIAL_SEEDS] as const;

export function buildHomeTestimonialCarousel(published: MarketingTestimonial[]) {
  return buildTestimonialCarousel(published, HOME_SEEDS);
}