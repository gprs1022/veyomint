import Link from "next/link";
import { ACADEMY_LEARNING_TRACKS } from "@/modules/academy/academy-tracks.data";
import { TechnologyPageSection } from "@/components/services/TechnologyPageSection";

export function AcademyLearningTracks() {
  return (
    <TechnologyPageSection
      id="tracks"
      label="Learning tracks"
      title="Explore learning tracks"
      subtitle="Start with animation today. AI and technology tracks are on the roadmap as courses publish."
      className="scroll-mt-24 border-t-0 pt-0"
    >
      <ul className="mt-10 grid gap-4 md:grid-cols-3">
        {ACADEMY_LEARNING_TRACKS.map((track) => {
          const available = track.status === "available";
          return (
            <li key={track.id}>
              {available && track.href ? (
                <Link href={track.href} className="group academy-track-card academy-track-card--available">
                  <TrackBody track={track} available />
                </Link>
              ) : (
                <div className="academy-track-card">
                  <TrackBody track={track} available={false} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </TechnologyPageSection>
  );
}

function TrackBody({
  track,
  available,
}: {
  track: (typeof ACADEMY_LEARNING_TRACKS)[number];
  available: boolean;
}) {
  return (
    <>
      <span
        className={`w-fit shrink-0 rounded-full px-2.5 py-0.5 font-[var(--font-jetbrains-mono)] text-[10px] tracking-wide uppercase ${
          available
            ? "bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
            : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
        }`}
      >
        {available ? track.courseCountLabel : "Planned"}
      </span>
      <h3 className="mt-4 text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">{track.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">{track.summary}</p>
      {available ? (
        <span className="mt-4 inline-flex text-sm font-semibold text-[var(--accent-creative-ink)] group-hover:underline">
          Explore courses →
        </span>
      ) : (
        <p className="mt-4 text-xs text-[var(--text-muted)]">Opens when the first course in this track is published.</p>
      )}
    </>
  );
}