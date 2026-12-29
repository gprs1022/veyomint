"use client";

import { TestimonialCarousel } from "@/components/marketing/TestimonialCarousel";
import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";

export function TestimonialsCarouselSlot({
  testimonials,
  headingId,
}: {
  testimonials: PublishedMarketingTrust["testimonials"];
  headingId: string;
}) {
  return (
    <div className="mt-10">
      <TestimonialCarousel testimonials={testimonials} labelledBy={headingId} />
    </div>
  );
}