/** Estimate reading time from markdown/plain text (≈200 wpm). */
export function estimateReadingMinutesFromText(text: string): number {
  const plain = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*_[\]`()>-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = plain ? plain.split(" ").length : 0;
  return Math.max(1, Math.ceil(words / 200));
}