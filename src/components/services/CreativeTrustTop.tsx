import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { ClientLogoStrip, VerifiedMetricsStrip } from "@/components/marketing/MarketingTrustSections";

type Props = {
  logos: PublishedMarketingTrust["clientLogos"];
  metrics: PublishedMarketingTrust["metrics"];
};

export function CreativeTrustTop({ logos, metrics }: Props) {
  if (logos.length > 0) {
    return <ClientLogoStrip logos={logos} stripLabel="Channels & partners" />;
  }
  if (metrics.length > 0) {
    return <VerifiedMetricsStrip metrics={metrics} />;
  }
  return null;
}