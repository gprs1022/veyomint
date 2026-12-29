import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { TestimonialsSection } from "@/components/marketing/TestimonialsSection";
import { buildTechnologyTestimonialCarousel } from "@/modules/marketing/technology-testimonial.seeds";

export function TechnologyTestimonialsPreCta({
  testimonials,
}: {
  testimonials: PublishedMarketingTrust["testimonials"];
}) {
  const slides = buildTechnologyTestimonialCarousel(testimonials);
  return (
    <TestimonialsSection
      testimonials={slides}
      title="What our clients say"
      headingId="tech-testimonials-heading"
      layout="carousel"
    />
  );
}