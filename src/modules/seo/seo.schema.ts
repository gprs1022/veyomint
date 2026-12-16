import { z } from "zod";

export const seoEntityTypeSchema = z.enum([
  "service",
  "product",
  "project",
  "blog",
  "course",
  "team",
]);

export type SeoEntityType = z.infer<typeof seoEntityTypeSchema>;

export const entitySeoUpdateSchema = z.object({
  entityType: seoEntityTypeSchema,
  id: z.string().uuid(),
  seoTitle: z.string().trim().max(120).nullable().optional(),
  metaDescription: z.string().trim().max(320).nullable().optional(),
  canonicalUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => !v || v.startsWith("/") || v.startsWith("https://") || v.startsWith("http://"),
      "Canonical URL must start with /, http://, or https://",
    )
    .nullable()
    .optional(),
  ogImageUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => !v || v.startsWith("/") || v.startsWith("https://") || v.startsWith("http://"),
      "OG image URL must start with /, http://, or https://",
    )
    .nullable()
    .optional(),
  focusKeyword: z.string().trim().max(120).nullable().optional(),
  noIndex: z.boolean().default(false),
});

export const locationFaqItemSchema = z.object({
  question: z.string().trim().min(3).max(240),
  answer: z.string().trim().min(5).max(1200),
});

export const locationPageInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens"),
  city: z.string().trim().min(2).max(100),
  region: z.string().trim().min(2).max(100),
  seoTitle: z.string().trim().min(5).max(120),
  metaDescription: z.string().trim().min(20).max(320),
  h1: z.string().trim().min(5).max(160),
  heroSummary: z.string().trim().min(10).max(500),
  bodyMarkdown: z.string().trim().min(20).max(15000),
  serviceSlugs: z.array(z.string().trim()).max(20).default([]),
  faqs: z.array(locationFaqItemSchema).max(12).default([]),
  canonicalUrl: z.string().trim().max(500).nullable().optional(),
  ogImageUrl: z.string().trim().max(500).nullable().optional(),
  focusKeyword: z.string().trim().max(120).nullable().optional(),
  noIndex: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const redirectRuleInputSchema = z
  .object({
    fromPath: z
      .string()
      .trim()
      .min(2)
      .max(300)
      .refine((v) => v.startsWith("/"), "Source path must start with /"),
    toPath: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .refine(
        (v) => v.startsWith("/") || v.startsWith("https://") || v.startsWith("http://"),
        "Destination must start with /, http://, or https://",
      ),
    statusCode: z.number().int().refine((c) => [301, 302, 307, 308].includes(c), {
      message: "Status code must be 301, 302, 307, or 308",
    }),
    isActive: z.boolean().default(true),
  })
  .refine((data) => data.fromPath !== data.toPath, {
    message: "Source path and destination path cannot be identical",
  });

export const seoDefaultsSettingSchema = z
  .object({
    bingVerification: z.string().trim().max(120).default(""),
    defaultOgImageUrl: z.string().trim().max(300).default("/og-image.png"),
    gtmContainerId: z.string().trim().max(64).default(""),
    gaMeasurementId: z.string().trim().max(64).default(""),
  })
  .catch({
    bingVerification: "",
    defaultOgImageUrl: "/og-image.png",
    gtmContainerId: "",
    gaMeasurementId: "",
  });
