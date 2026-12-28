import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { TestimonialsSection } from "@/components/marketing/MarketingTrustSections";

export function TechnologyTestimonialsPreCta({
  testimonials,
}: {
  testimonials: PublishedMarketingTrust["testimonials"];
}) {
  if (testimonials.length === 0) return null;
  return (
    <TestimonialsSection
      testimonials={testimonials}
      title="What our clients say"
      headingId="tech-testimonials-heading"
    />
  );
}