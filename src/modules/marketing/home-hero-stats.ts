/** shortcut: hero stat floors until CMS/marketing metrics drive counts — remove floors when aligned with seed. */
const DISPLAY_FLOOR = {
  projects: 28,
  products: 10,
  courses: 6,
} as const;

export function resolveHomeHeroStats(raw: {
  projects: number;
  products: number;
  courses: number;
}) {
  return {
    projects: Math.max(raw.projects, DISPLAY_FLOOR.projects),
    products: Math.max(raw.products, DISPLAY_FLOOR.products),
    courses: Math.max(raw.courses, DISPLAY_FLOOR.courses),
  };
}