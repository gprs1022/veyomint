export type AcademyTrackStatus = "available" | "planned";

export type AcademyLearningTrack = {
  id: string;
  title: string;
  summary: string;
  status: AcademyTrackStatus;
  /** Anchor on homepage for available tracks */
  href?: string;
  courseCountLabel?: string;
};

export const ACADEMY_LEARNING_TRACKS: AcademyLearningTrack[] = [
  {
    id: "animation",
    title: "Animation & Creative Production",
    summary:
      "Create character-driven 2D scenes or work through a Blender production pipeline with live classes and replays.",
    status: "available",
    href: "#courses",
    courseCountLabel: "2 courses available",
  },
  {
    id: "ai-automation",
    title: "AI & Automation",
    summary: "Planned track for practical AI assistants, workflow automation, and guarded production use.",
    status: "planned",
  },
  {
    id: "technology",
    title: "Technology & Software Development",
    summary: "Planned track for project-based coding — from prototypes to deployable software.",
    status: "planned",
  },
];