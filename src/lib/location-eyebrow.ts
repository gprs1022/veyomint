/** Avoid `MADHYA PRADESH • MADHYA PRADESH` style duplicate region eyebrows. */
export function formatLocationEyebrow(city: string, region: string): string {
  const cityNorm = city.trim().toLowerCase();
  const regionNorm = region.trim().toLowerCase();
  if (!regionNorm || cityNorm === regionNorm) {
    return city.trim();
  }
  return `${city.trim()} • ${region.trim()}`;
}