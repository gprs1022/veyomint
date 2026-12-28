import { z } from "zod";

const mediaSlugSchema = z
  .string()
  .trim()
  .min(3)
  .max(120)
  .regex(/^[a-z0-9.-]+$/, "Invalid avatar reference");

export const creatorApplyBodySchema = z.object({
  roleType: z.enum(["voice_artist", "script_writer"]),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().min(8).max(20),
  languages: z.string().trim().min(2).max(200),
  stylesOrGenres: z.string().trim().min(2).max(240),
  expectedRate: z.string().trim().min(1).max(80),
  sampleUrl: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith("https://") || u.startsWith("http://"), "URL must start with http(s)://"),
  portfolioUrl: z.string().trim().max(300).optional().or(z.literal("")),
  bio: z.string().trim().min(10).max(1500),
  avatarMediaSlug: mediaSlugSchema,
  website: z.string().optional(),
});

export type CreatorApplyBody = z.infer<typeof creatorApplyBodySchema>;

export function parseExpectedRateMinor(expectedRate: string): number {
  const digits = expectedRate.replace(/[^\d]/g, "");
  const n = Number.parseInt(digits, 10);
  if (!Number.isFinite(n) || n <= 0) return 19_900;
  if (n < 2_000) return n * 100;
  return n;
}

export function slugifyCreatorName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || "creator";
}