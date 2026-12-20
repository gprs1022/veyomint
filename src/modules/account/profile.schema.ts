import { z } from "zod";

const optionalUrl = z.union([z.literal(""), z.string().trim().url().max(500)]);

export const updateAccountProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    phone: z.string().trim().max(20).optional().or(z.literal("")),
    username: z
      .union([
        z.literal(""),
        z
          .string()
          .trim()
          .min(3)
          .max(32)
          .regex(/^[a-z0-9_]+$/i, "Username: letters, numbers, underscore only"),
      ])
      .optional(),
    avatarUrl: optionalUrl.optional(),
    bio: z.string().trim().max(2000).optional().or(z.literal("")),
    country: z.string().trim().max(80).optional().or(z.literal("")),
    companyName: z.string().trim().max(120).optional().or(z.literal("")),
    socialLinksJson: z
      .object({
        website: optionalUrl.optional(),
        instagram: optionalUrl.optional(),
        youtube: optionalUrl.optional(),
        linkedin: optionalUrl.optional(),
      })
      .partial()
      .optional(),
  })
  .strict();

export type UpdateAccountProfileInput = z.infer<typeof updateAccountProfileSchema>;