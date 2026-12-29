import { PublishStatus } from "@prisma/client";
import type { MarketingTestimonial } from "@/modules/cms/cms.types";
import { buildTestimonialCarousel } from "@/modules/marketing/testimonial-carousel.build";

/** Student voice placeholders until CMS publishes Academy/BOTH testimonials. */
export const ACADEMY_TESTIMONIAL_SEEDS: MarketingTestimonial[] = [
  {
    id: "seed-academy-2d-student",
    quote:
      "Live classes kept me accountable. I finished a short scene for my portfolio and understood lip-sync timing in a way YouTube tutorials never clicked.",
    clientName: "Priya N.",
    role: "2D Animation cohort",
    company: "Learner",
    avatarUrl: null,
    rating: 5,
    projectSlug: null,
    studio: "BOTH",
    status: PublishStatus.PUBLISHED,
    displayOrder: 0,
  },
  {
    id: "seed-academy-blender-student",
    quote:
      "The Blender track broke lighting and staging into weekly milestones. Replays helped when I missed a live session during office hours.",
    clientName: "Rahul K.",
    role: "3D Blender cohort",
    company: "Learner",
    avatarUrl: null,
    rating: 5,
    projectSlug: null,
    studio: "BOTH",
    status: PublishStatus.PUBLISHED,
    displayOrder: 1,
  },
  {
    id: "seed-academy-community",
    quote:
      "Batch WhatsApp made it easy to share WIP frames and get feedback before critique day. Dashboard links for class and communities were always in one place.",
    clientName: "Ananya S.",
    role: "Animation learner",
    company: "Learner",
    avatarUrl: null,
    rating: 5,
    projectSlug: null,
    studio: "BOTH",
    status: PublishStatus.PUBLISHED,
    displayOrder: 2,
  },
  {
    id: "seed-academy-project",
    quote:
      "I joined for storyboarding fundamentals and left with a finished animatic I can show clients — the project briefs felt like real studio notes, not homework filler.",
    clientName: "Dev P.",
    role: "Story & motion learner",
    company: "Learner",
    avatarUrl: null,
    rating: 5,
    projectSlug: null,
    studio: "BOTH",
    status: PublishStatus.PUBLISHED,
    displayOrder: 3,
  },
];

export function buildAcademyTestimonialCarousel(published: MarketingTestimonial[]) {
  const cmsBoth = published.filter((row) => row.studio === "BOTH");
  return buildTestimonialCarousel(cmsBoth, ACADEMY_TESTIMONIAL_SEEDS);
}