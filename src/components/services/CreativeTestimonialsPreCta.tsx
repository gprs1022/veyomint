import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { TestimonialsSection } from "@/components/marketing/MarketingTrustSections";

export function CreativeTestimonialsPreCta({
  testimonials,
}: {
  testimonials: PublishedMarketingTrust["testimonials"];
}) {
  const slice = testimonials.slice(0, 3);
  if (slice.length === 0) return null;
  return (
    <TestimonialsSection
      testimonials={slice}
      title="What animation clients say"
      headingId="creative-testimonials-heading"
    />
  );
}