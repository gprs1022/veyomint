import type { Metadata } from "next";
import { getPublishedCourses } from "@/modules/academy/academy.repo";
import { getMarketingTrustSettings, selectPublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildOrganizationGraphJsonLd } from "@/lib/seo/schema";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";
import { JsonLd } from "@/components/seo/JsonLd";
import { AcademyStudioHero } from "@/components/academy/AcademyStudioHero";
import { AcademyToolsMarquee } from "@/components/academy/AcademyToolsMarquee";
import { AcademyLearningTracks } from "@/components/academy/AcademyLearningTracks";
import { AcademyFeaturedCourses } from "@/components/academy/AcademyFeaturedCourses";
import { AcademyInstructorSection } from "@/components/academy/AcademyInstructorSection";
import { AcademyHowItWorks } from "@/components/academy/AcademyHowItWorks";
import { AcademyTestimonialsSection } from "@/components/academy/AcademyTestimonialsSection";
import { AcademyFaqSection } from "@/components/academy/AcademyFaqSection";
import { AcademyEnquiryPanel } from "@/components/academy/AcademyEnquiryPanel";
import { AcademyStickyCtaBar } from "@/components/academy/AcademyStickyCtaBar";

export const metadata: Metadata = buildPageMetadata({
  title: "Veyomint Academy — Project-Based Learning",
  description:
    "Project-based Animation courses with Sandeep Singh (ToonAcharya). Live classes, replays, and future tracks in AI and technology.",
  path: "/academy",
});

export default async function AcademyCatalogPage() {
  const [courses, marketingTrust] = await Promise.all([getPublishedCourses(), getMarketingTrustSettings()]);
  const publishedMarketing = selectPublishedMarketingTrust(marketingTrust);
  const courseOptions = courses.map((c) => ({ value: c.slug, label: c.title }));

  return (
    <main className="overflow-x-clip pb-24">
      <JsonLd
        data={buildOrganizationGraphJsonLd({
          email: VEYOMINT_CONTACT_EMAIL,
          telephone: "+91 74711 78742",
          locality: "Noida, Uttar Pradesh",
        })}
      />
      <AcademyStudioHero afterHero={<AcademyToolsMarquee attached />} />
      <div className="mx-auto mt-8 max-w-7xl px-4 sm:mt-10 sm:px-6 lg:px-8">
        <AcademyLearningTracks />
        <AcademyInstructorSection />
        <AcademyHowItWorks />
      </div>
      <AcademyFeaturedCourses courses={courses} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AcademyTestimonialsSection testimonials={publishedMarketing.testimonials} />
        <AcademyFaqSection />
        <AcademyEnquiryPanel
          courseOptions={[
            ...courseOptions,
            { value: "undecided", label: "Not sure yet" },
            { value: "general", label: "General Academy question" },
          ]}
        />
      </div>
      <AcademyStickyCtaBar />
    </main>
  );
}