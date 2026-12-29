import type { Metadata } from "next";
import { StudioType } from "@prisma/client";
import {
  getMarketingTrustSettings,
  getPublishedProductBySlug,
  getPublishedServices,
  getTechnologyStudioSettings,
  selectPublishedMarketingTrust,
} from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildServiceJsonLd } from "@/lib/seo/schema";
import {
  TechnologyDeliveryProcess,
  TechnologyEngagementModels,
  TechnologyFaqs,
  TechnologyStudioHero,
} from "@/components/services/TechnologyStudioSections";
import { JsonLd } from "@/components/seo/JsonLd";
import { TechnologyTrustTop } from "@/components/services/TechnologyTrustTop";
import { TechnologyServicesBento } from "@/components/services/TechnologyServicesBento";
import { KagazGoFeaturedWork } from "@/components/services/KagazGoFeaturedWork";
import { TechnologyDualMarquee } from "@/components/services/TechnologyDualMarquee";
import { TechnologyAiShowcase } from "@/components/services/TechnologyAiShowcase";
import { TechnologyVisionSection } from "@/components/services/TechnologyVisionSection";
import { TechnologyTestimonialsPreCta } from "@/components/services/TechnologyTestimonialsPreCta";
import { TechnologyCatalogCollapse } from "@/components/services/TechnologyCatalogCollapse";
import { TechnologyEnquiryPanel } from "@/components/services/TechnologyEnquiryPanel";
import { TechnologyStickyCtaBar } from "@/components/services/TechnologyStickyCtaBar";

export const metadata: Metadata = buildPageMetadata({
  title: "Technology Studio — Web, Mobile & AI",
  description:
    "Mobile apps (Flutter & Kotlin), full-stack Next.js & PostgreSQL platforms, custom enterprise software, UI/UX, and AI automation in Noida, Delhi NCR & India.",
  path: "/services/technology",
});

export default async function TechnologyStudioPage() {
  const [services, marketingTrust, kagazgo, techStudio] = await Promise.all([
    getPublishedServices(StudioType.TECHNOLOGY),
    getMarketingTrustSettings(),
    getPublishedProductBySlug("kagazgo"),
    getTechnologyStudioSettings(),
  ]);
  const publishedMarketing = selectPublishedMarketingTrust(marketingTrust, "TECHNOLOGY");

  return (
    <main className="w-full min-w-0 overflow-x-clip pb-24">
      <JsonLd
        data={buildServiceJsonLd({
          title: "Veyomint Technology Studio",
          description:
            "Full-stack web engineering, Flutter & Kotlin mobile app development, AI automation, and game development.",
          path: "/services/technology",
          serviceType: "Software Engineering & AI Development",
        })}
      />
      <TechnologyStudioHero
        availabilityLabel={techStudio.availabilityLabel}
        afterHero={<TechnologyDualMarquee attached />}
      />
      <div className="mx-auto mt-8 max-w-7xl px-4 sm:mt-10 sm:px-6 lg:px-8">
      <TechnologyTrustTop logos={publishedMarketing.clientLogos} metrics={publishedMarketing.metrics} />
      <TechnologyServicesBento />
      <KagazGoFeaturedWork
        product={
          kagazgo
            ? {
                slug: kagazgo.slug,
                name: kagazgo.name,
                tagline: kagazgo.tagline,
                shortDescription: kagazgo.shortDescription,
                playStoreUrl: kagazgo.playStoreUrl,
              }
            : null
        }
      />
      <TechnologyAiShowcase />
      <TechnologyVisionSection />
      <TechnologyDeliveryProcess />
      <TechnologyEngagementModels />
      <TechnologyTestimonialsPreCta testimonials={publishedMarketing.testimonials} />
      <TechnologyFaqs />
      <TechnologyEnquiryPanel />
      </div>
      <TechnologyCatalogCollapse
        services={services.map((s) => ({
          id: s.id,
          slug: s.slug,
          title: s.title,
          fullDesc: s.fullDesc,
          deliverables: s.deliverables,
        }))}
      />
      <TechnologyStickyCtaBar />
    </main>
  );
}