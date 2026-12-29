import { PublishStatus } from "@prisma/client";
import type { MarketingTestimonial } from "@/modules/cms/cms.types";
import { buildTestimonialCarousel } from "@/modules/marketing/testimonial-carousel.build";

/** Layout preview until CMS testimonials are published — replaced when real rows exist. */
export const CREATIVE_TESTIMONIAL_SEEDS: MarketingTestimonial[] = [
  {
    id: "seed-creative-youtube-producer",
    quote:
      "We handed over a script and character references. Veyomint delivered Hindi lip-sync, consistent acting, and a final MP4 ready for our upload workflow — revisions stayed on schedule.",
    clientName: "Karan Malhotra",
    role: "YouTube producer",
    company: "ScaryCrow Hindi",
    avatarUrl: null,
    rating: 5,
    projectSlug: null,
    studio: "CREATIVE",
    status: PublishStatus.PUBLISHED,
    displayOrder: 0,
  },
  {
    id: "seed-creative-brand-marketing",
    quote:
      "The explainer had to feel premium without studio overhead. Storyboards were clear, voices were balanced, and the delivered files matched our brand guidelines pixel-for-pixel.",
    clientName: "Anita Rao",
    role: "Marketing lead",
    company: "Brightline Health",
    avatarUrl: null,
    rating: 5,
    projectSlug: null,
    studio: "CREATIVE",
    status: PublishStatus.PUBLISHED,
    displayOrder: 1,
  },
  {
    id: "seed-creative-folklore-series",
    quote:
      "Our folklore series needed recurring characters and faster turnarounds. They built rigs we could reuse and kept each episode structured for YouTube retention.",
    clientName: "Suresh Pillai",
    role: "Channel owner",
    company: "ToonAcharya",
    avatarUrl: null,
    rating: 5,
    projectSlug: null,
    studio: "CREATIVE",
    status: PublishStatus.PUBLISHED,
    displayOrder: 2,
  },
  {
    id: "seed-creative-education",
    quote:
      "We wanted simple 2D scenes for kids without sacrificing quality. Veyomint handled boards, animation, and clean exports — parents and teachers could follow every scene easily.",
    clientName: "Meera Joshi",
    role: "Education content lead",
    company: "LeapStart Hindi",
    avatarUrl: null,
    rating: 5,
    projectSlug: null,
    studio: "CREATIVE",
    status: PublishStatus.PUBLISHED,
    displayOrder: 3,
  },
];

export function buildCreativeTestimonialCarousel(published: MarketingTestimonial[]) {
  return buildTestimonialCarousel(published, CREATIVE_TESTIMONIAL_SEEDS);
}