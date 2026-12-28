import type { Metadata } from "next";
import { StudioType } from "@prisma/client";
import {
  getCreativeShowcaseSettings,
  getMarketingTrustSettings,
  getPublishedProjects,
  getPublishedServices,
  selectPublishedMarketingTrust,
} from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildServiceJsonLd } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { CreativeStudioHero } from "@/components/services/CreativeStudioHero";
import { CreativeHeroTrustStrip } from "@/components/services/CreativeHeroTrustStrip";
import { CreativeTrustTop } from "@/components/services/CreativeTrustTop";
import { CreativeFeaturedProductions } from "@/components/services/CreativeFeaturedProductions";
import { CreativeServicesBento } from "@/components/services/CreativeServicesBento";
import { CreativeToolsMarquee } from "@/components/services/CreativeToolsMarquee";
import { CreativeStudioPricing } from "@/components/services/CreativeStudioPricing";
import { CreativeProductionProcess } from "@/components/services/CreativeProductionProcess";
import { CreativeCharacterShowcase } from "@/components/services/CreativeCharacterShowcase";
import { CreativeBrandedChannels } from "@/components/services/CreativeBrandedChannels";
import { CreativeVisionSection } from "@/components/services/CreativeVisionSection";
import { CreativeConversionCta } from "@/components/services/CreativeConversionCta";
import { CreativeTestimonialsPreCta } from "@/components/services/CreativeTestimonialsPreCta";
import { CreativeFaqs } from "@/components/services/CreativeFaqs";
import { CreativeEnquiryPanel } from "@/components/services/CreativeEnquiryPanel";
import { CreativeStickyCtaBar } from "@/components/services/CreativeStickyCtaBar";

export const metadata: Metadata = buildPageMetadata({
  title: "Animation Studio — 2D YouTube & Brand Animation",
  description:
    "Veyomint Animation Studio — custom 2D characters, Hindi and English lip-sync, YouTube creator packages, and publish-ready masters for channels and brands.",
  path: "/services/creative",
});

export default async function CreativeStudioPage() {
  const [showcase, creativeProjects, services, marketingTrust] = await Promise.all([
    getCreativeShowcaseSettings(),
    getPublishedProjects({ category: "animation" }),
    getPublishedServices(StudioType.CREATIVE),
    getMarketingTrustSettings(),
  ]);
  const publishedMarketing = selectPublishedMarketingTrust(marketingTrust, "CREATIVE");
  const hasTrustStrip =
    publishedMarketing.clientLogos.length > 0 || publishedMarketing.metrics.length > 0;

  return (
    <main className="overflow-x-clip pb-24">
      <JsonLd
        data={buildServiceJsonLd({
          title: "Veyomint Animation Studio",
          description:
            "2D animation, character design, rigging, and YouTube creator production packages for Hindi and English channels.",
          path: "/services/creative",
          serviceType: "2D Animation & YouTube Production",
        })}
      />
      <CreativeStudioHero afterHero={<CreativeToolsMarquee attached />} />
      <div className="mx-auto mt-8 max-w-7xl px-4 sm:mt-10 sm:px-6 lg:px-8">
        {hasTrustStrip ? (
          <CreativeTrustTop logos={publishedMarketing.clientLogos} metrics={publishedMarketing.metrics} />
        ) : (
          <CreativeHeroTrustStrip />
        )}
        <CreativeFeaturedProductions
          projects={creativeProjects.map((p) => ({
            slug: p.slug,
            title: p.title,
            headline: p.headline,
          }))}
        />
        <CreativeServicesBento
          services={services.map((s) => ({
            slug: s.slug,
            title: s.title,
            fullDesc: s.fullDesc,
            deliverables: s.deliverables,
          }))}
        />
        <CreativeStudioPricing />
        <CreativeProductionProcess />
        <CreativeCharacterShowcase items={showcase.characterVault} />
        <CreativeBrandedChannels clientLogos={publishedMarketing.clientLogos} />
        <CreativeVisionSection />
        <CreativeConversionCta />
        <CreativeTestimonialsPreCta testimonials={publishedMarketing.testimonials} />
        <CreativeFaqs />
        <CreativeEnquiryPanel />
      </div>
      <CreativeStickyCtaBar />
    </main>
  );
}