import { z } from "zod";

export const technologyStudioSettingSchema = z
  .object({
    availabilityLabel: z.string().trim().max(80).optional(),
    expiresAt: z.string().trim().max(40).optional(),
  })
  .catch({});

export type TechnologyStudioSetting = z.infer<typeof technologyStudioSettingSchema>;

export function resolveActiveAvailabilityLabel(
  setting: TechnologyStudioSetting,
  now = new Date(),
): string | null {
  const label = setting.availabilityLabel?.trim();
  if (!label) return null;
  const expires = setting.expiresAt?.trim();
  if (expires) {
    const end = new Date(expires);
    if (!Number.isNaN(end.getTime()) && end.getTime() < now.getTime()) return null;
  }
  return label;
}