import Image from "next/image";
import { TechnologyRoboticBackdrop } from "@/components/services/TechnologyRoboticBackdrop";
import { TechnologyPageSection } from "@/components/services/TechnologyPageSection";
import { ACADEMY_VISUALS } from "@/modules/academy/academy.visuals";

export function AcademyVisionSection() {
  return (
    <TechnologyRoboticBackdrop
      imageSrc={ACADEMY_VISUALS.visionPrototypeTable}
      imagePosition="70% center"
      intensity="subtle"
      gradientDirection="to-right"
      className="tech-viewport-bleed border-y border-[var(--border-subtle)] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <TechnologyPageSection id="vision" label="Our vision" title="Learn by making real projects." className="border-t-0 py-0">
          <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:items-center">
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              We help learners turn practical skills into things they can show — from an animated scene to a working
              software prototype. AI and technology tracks will use the same cohort model when they publish.
            </p>
            <figure className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_88%,transparent)] backdrop-blur-sm">
              <Image
                src={ACADEMY_VISUALS.visionPrototypeTable}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 520px"
                className="object-cover"
              />
            </figure>
          </div>
        </TechnologyPageSection>
      </div>
    </TechnologyRoboticBackdrop>
  );
}