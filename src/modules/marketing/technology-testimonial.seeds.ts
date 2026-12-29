import { PublishStatus } from "@prisma/client";
import type { MarketingTestimonial } from "@/modules/cms/cms.types";
import { buildTestimonialCarousel } from "@/modules/marketing/testimonial-carousel.build";

/** Layout preview until CMS testimonials are published — replaced when real rows exist. */
export const TECHNOLOGY_TESTIMONIAL_SEEDS: MarketingTestimonial[] = [
  {
    id: "seed-tech-riya-mehta",
    quote:
      "We needed a website that made our services easy to understand. Veyomint helped us simplify the pages, and now I can update our portfolio myself whenever we finish a project.",
    clientName: "Riya Mehta",
    role: "Website development",
    company: "WebX",
    avatarUrl: null,
    rating: 5,
    projectSlug: null,
    studio: "TECHNOLOGY",
    status: PublishStatus.PUBLISHED,
    displayOrder: 0,
  },
  {
    id: "seed-tech-mobile-founder",
    quote:
      "They translated our rough feature list into a clear build plan, shipped the Flutter app to Play Store, and documented handover so our team could own releases.",
    clientName: "Arjun Kapur",
    role: "Founder",
    company: "FieldOps",
    avatarUrl: null,
    rating: 5,
    projectSlug: null,
    studio: "TECHNOLOGY",
    status: PublishStatus.PUBLISHED,
    displayOrder: 1,
  },
  {
    id: "seed-tech-ai-ops",
    quote:
      "Our support team was drowning in repeat tickets. The automation Veyomint built routes requests, drafts replies for review, and logs everything — we cut manual triage without bypassing humans.",
    clientName: "Neha Desai",
    role: "Operations lead",
    company: "Northline Logistics",
    avatarUrl: null,
    rating: 5,
    projectSlug: null,
    studio: "TECHNOLOGY",
    status: PublishStatus.PUBLISHED,
    displayOrder: 2,
  },
  {
    id: "seed-tech-platform",
    quote:
      "PostgreSQL, auth, and admin tooling were scoped like a product team, not a slide deck. Milestones were predictable and we always knew what shipped each sprint.",
    clientName: "Vikram Shah",
    role: "Product manager",
    company: "Studio Ledger",
    avatarUrl: null,
    rating: 5,
    projectSlug: null,
    studio: "TECHNOLOGY",
    status: PublishStatus.PUBLISHED,
    displayOrder: 3,
  },
];

export function buildTechnologyTestimonialCarousel(published: MarketingTestimonial[]) {
  return buildTestimonialCarousel(published, TECHNOLOGY_TESTIMONIAL_SEEDS);
}