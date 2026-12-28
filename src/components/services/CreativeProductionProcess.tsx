import { TechnologyRoboticBackdrop } from "@/components/services/TechnologyRoboticBackdrop";
import { CreativePageSection } from "@/components/services/CreativePageSection";
import { CreativeProcessVisual } from "@/components/services/CreativeProcessVisual";
import { CREATIVE_STUDIO_VISUALS } from "@/modules/creative/creative-studio.visuals";

const STEPS = [
  {
    title: "Story & scope",
    description: "Script, references, and production brief aligned to your episode or series.",
    review: "Approved brief before boards",
  },
  {
    title: "Storyboard & character design",
    description: "Locked boards and model sheets for characters you will see on screen.",
    review: "Board and character sign-off",
  },
  {
    title: "Animation & audio",
    description: "Scene previews, voice, and lip-sync as scoped in your package.",
    review: "Preview cuts for feedback rounds",
  },
  {
    title: "Final delivery",
    description: "Agreed master format, project stills, and handover checklist.",
    review: "Master approval before publish",
  },
] as const;

export function CreativeProductionProcess() {
  return (
    <TechnologyRoboticBackdrop
      imageSrc={CREATIVE_STUDIO_VISUALS.featuredMyth}
      imagePosition="55% center"
      intensity="medium"
      gradientDirection="to-left"
      className="tech-viewport-bleed scroll-mt-24 border-y border-[var(--border-subtle)] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CreativePageSection
          id="process"
          label="Production process"
          title="From script to final master"
          subtitle="See what you'll review at each stage of production."
          className="scroll-mt-24 border-t-0 py-0"
        >
          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
            <ol className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              {STEPS.map((step, i) => (
                <li
                  key={step.title}
                  className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_88%,transparent)] p-5 backdrop-blur-md"
                >
                  <p className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--accent-creative-ink)]">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-[var(--text-primary)]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{step.description}</p>
                  <p className="mt-3 text-xs text-[var(--text-muted)]">You review: {step.review}</p>
                </li>
              ))}
            </ol>
            <div className="lg:col-span-5">
              <CreativeProcessVisual />
              <p className="mt-3 text-xs text-[var(--text-muted)]">Concept artwork — illustrative production mood</p>
            </div>
          </div>
        </CreativePageSection>
      </div>
    </TechnologyRoboticBackdrop>
  );
}