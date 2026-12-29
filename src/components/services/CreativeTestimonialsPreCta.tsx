import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { TestimonialsSection } from "@/components/marketing/TestimonialsSection";
import { buildCreativeTestimonialCarousel } from "@/modules/marketing/creative-testimonial.seeds";

export function CreativeTestimonialsPreCta({
  testimonials,
}: {
  testimonials: PublishedMarketingTrust["testimonials"];
}) {
  const slides = buildCreativeTestimonialCarousel(testimonials);
  return (
    <TestimonialsSection
      testimonials={slides}
      title="What animation clients say"
      headingId="creative-testimonials-heading"
      layout="carousel"
    />
  );
}