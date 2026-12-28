import { TechnologyRoboticBackdrop } from "@/components/services/TechnologyRoboticBackdrop";
import { CreativePageSection } from "@/components/services/CreativePageSection";
import { CREATIVE_STUDIO_VISUALS } from "@/modules/creative/creative-studio.visuals";

export function CreativeVisionSection() {
  return (
    <TechnologyRoboticBackdrop
      imageSrc={CREATIVE_STUDIO_VISUALS.featuredFolklore}
      imagePosition="center 30%"
      intensity="strong"
      gradientDirection="to-right"
      className="tech-viewport-bleed border-y border-[var(--border-subtle)] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CreativePageSection
          id="creative-vision"
          label="Our craft"
          title="Stories rooted in Indian folklore, finished for modern screens"
          className="border-t-0 py-0"
        >
          <div className="mt-8 max-w-3xl space-y-4 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_88%,transparent)] p-6 backdrop-blur-md sm:p-8">
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              We design characters, write in Hindi and English, and deliver YouTube-ready masters — with review rounds
              at each production stage so you always know what you are approving.
            </p>
            <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              Background art on this page is Veyomint concept illustration — not a claim about third-party IP or
              guaranteed platform results.
            </p>
          </div>
        </CreativePageSection>
      </div>
    </TechnologyRoboticBackdrop>
  );
}