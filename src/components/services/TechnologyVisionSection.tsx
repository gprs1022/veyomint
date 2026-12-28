import { TechnologyRoboticBackdrop } from "@/components/services/TechnologyRoboticBackdrop";
import { TechnologyPageSection } from "@/components/services/TechnologyPageSection";
import { TECHNOLOGY_STUDIO_VISUALS } from "@/modules/technology/technology-studio.visuals";

export function TechnologyVisionSection() {
  return (
    <TechnologyRoboticBackdrop
      imageSrc={TECHNOLOGY_STUDIO_VISUALS.humanoidStudioEmerald}
      imagePosition="55% center"
      intensity="strong"
      gradientDirection="to-right"
      className="tech-viewport-bleed border-y border-[var(--border-subtle)] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <TechnologyPageSection
        id="tech-vision"
        label="Our vision"
        title="Technology that gives people more time for the work that needs them"
        className="border-t-0 py-0"
      >
        <div className="mt-8 max-w-3xl space-y-4 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_88%,transparent)] p-6 backdrop-blur-md sm:p-8">
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            We build software and AI that take repetitive steps out of everyday work, give teams clearer information,
            and keep important decisions with people.
          </p>
          <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            Robotics imagery in the background illustrates automation and inspection concepts — not a claim that Veyomint
            ships hardware. Shipped proof stays on product and portfolio pages.
          </p>
        </div>
      </TechnologyPageSection>
      </div>
    </TechnologyRoboticBackdrop>
  );
}