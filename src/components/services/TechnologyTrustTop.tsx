import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { ClientLogoStrip, VerifiedMetricsStrip } from "@/components/marketing/MarketingTrustSections";

type Props = {
  logos: PublishedMarketingTrust["clientLogos"];
  metrics: PublishedMarketingTrust["metrics"];
};

/** Selected clients or verified metrics only — no product strip on this page (see doc 21 / redesign HTML). */
export function TechnologyTrustTop({ logos, metrics }: Props) {
  if (logos.length > 0) {
    return <ClientLogoStrip logos={logos} stripLabel="Selected clients" />;
  }

  if (metrics.length > 0) {
    return <VerifiedMetricsStrip metrics={metrics} />;
  }

  return null;
}