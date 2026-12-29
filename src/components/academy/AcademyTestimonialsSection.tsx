import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { TestimonialsSection } from "@/components/marketing/TestimonialsSection";
import { buildAcademyTestimonialCarousel } from "@/modules/marketing/academy-testimonial.seeds";

export function AcademyTestimonialsSection({
  testimonials,
}: {
  testimonials: PublishedMarketingTrust["testimonials"];
}) {
  const slides = buildAcademyTestimonialCarousel(testimonials);
  return (
    <TestimonialsSection
      testimonials={slides}
      title="What students say"
      headingId="academy-testimonials-heading"
      layout="carousel"
    />
  );
}