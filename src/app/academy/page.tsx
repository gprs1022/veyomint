import type { Metadata } from "next";
import { getPublishedCourses } from "@/modules/academy/academy.repo";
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
import { AcademyVisionSection } from "@/components/academy/AcademyVisionSection";
import { AcademyLandingFaq } from "@/components/academy/AcademyLandingFaq";
import { AcademyStickyCtaBar } from "@/components/academy/AcademyStickyCtaBar";

export const metadata: Metadata = buildPageMetadata({
  title: "Veyomint Academy — Project-Based Learning",
  description:
    "Project-based Animation courses with Sandeep Singh (ToonAcharya). Live classes, replays, and future tracks in AI and technology.",
  path: "/academy",
});

export default async function AcademyCatalogPage() {
  const courses = await getPublishedCourses();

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
      <AcademyVisionSection />
      <AcademyLandingFaq />
      <AcademyStickyCtaBar />
    </main>
  );
}