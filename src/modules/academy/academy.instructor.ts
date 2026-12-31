/** Lead instructor for published Animation courses — verified team + ToonAcharya. */
export const ACADEMY_ANIMATION_INSTRUCTOR = {
  name: "Sandeep Singh",
  brand: "ToonAcharya",
  role: "Senior 2D Animator @ Veyomint",
  linkedInHref: "https://www.linkedin.com/in/sandeep-singh-3a7297456/",
  avatarSrc: "/marketing/academy/sandeep-singh-instructor.jpg",
  portfolioHref: "/portfolio/toonacharya-creative-animation-showcase",
  creativePortfolioHref: "https://sandeepsinghprotfolio.vercel.app/",
  summary:
    "Sandeep leads ToonAcharya and teaches Veyomint Academy’s Animation courses — Hindi horror, folklore, and Adobe Animate CC production on @ScaryCrow-v8v and @ToonAcharya.",
} as const;

export function formatAnimationInstructorName(): string {
  return `${ACADEMY_ANIMATION_INSTRUCTOR.name} (${ACADEMY_ANIMATION_INSTRUCTOR.brand})`;
}

export function isAnimationLeadInstructor(instructorNameFromDb: string): boolean {
  const trimmed = instructorNameFromDb.trim();
  if (!trimmed) return true;
  const lead = formatAnimationInstructorName();
  return trimmed === lead || trimmed.startsWith(`${ACADEMY_ANIMATION_INSTRUCTOR.name} (`);
}

export function resolveCourseInstructorName(category: string, instructorNameFromDb: string): string {
  const trimmed = instructorNameFromDb.trim();
  if (trimmed.length >= 2) {
    return trimmed;
  }
  if (category === "animation") {
    return formatAnimationInstructorName();
  }
  return "Veyomint Academy";
}