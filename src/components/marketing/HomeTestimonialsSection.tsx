import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { TestimonialsSection } from "@/components/marketing/TestimonialsSection";
import { buildHomeTestimonialCarousel } from "@/modules/marketing/home-testimonial.carousel";

export function HomeTestimonialsSection({
  testimonials,
}: {
  testimonials: PublishedMarketingTrust["testimonials"];
}) {
  const slides = buildHomeTestimonialCarousel(testimonials);
  return (
    <TestimonialsSection
      testimonials={slides}
      title="What our clients say"
      headingId="home-testimonials-heading"
      layout="carousel"
    />
  );
}