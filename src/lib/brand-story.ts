/** Splits a CMS story like "Idea → Product → Story → Growth" into stage labels. */
export function parseBrandStoryStages(story: string): string[] {
  return story
    .split(/\s*(?:→|->|›|»)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
}