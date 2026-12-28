import { z } from "zod";
import { PublishStatus } from "@prisma/client";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";

const assetOrUrlSchema = z
  .string()
  .trim()
  .min(1)
  .refine((v) => v.startsWith("/") || v.startsWith("http"), "Use a site path or https URL");

export const marketingStudioFilterSchema = z.enum(["TECHNOLOGY", "CREATIVE", "BOTH"]);

export const stringArraySchema = z.array(z.string()).catch([]);

export const thirdPartySchema = z.object({
  name: z.string(),
  purpose: z.string(),
  privacyUrl: z.string(),
});

export const privacyPolicySchema = z.object({
  effectiveDate: z.string().default(""),
  lastReviewed: z.string().default(""),
  dataCollected: z.array(z.string()).default([]),
  thirdParties: z.array(thirdPartySchema).default([]),
  retentionPolicy: z.string().default(""),
  deletionInstructions: z.string().default(""),
  contactEmail: z.string().default(VEYOMINT_CONTACT_EMAIL),
  coppaCompliant: z.boolean().default(false),
  gdprCompliant: z.boolean().default(false),
});

export const productFaqSchema = z.array(
  z.object({
    question: z.string(),
    answer: z.string(),
  }),
).catch([]);

export const galleryImageSchema = z.object({
  url: z.string(),
  caption: z.string().optional(),
});

export const characterSheetSchema = z.object({
  name: z.string(),
  category: z.string(),
  imageUrl: z.string(),
  notes: z.string().optional(),
});

export const caseStudySchema = z.object({
  problemOrBrief: z.string().optional(),
  goalsAndScope: z.array(z.string()).optional(),
  processAndDecisions: z.array(z.string()).optional(),
  deliverables: z
    .array(z.object({ title: z.string(), description: z.string() }))
    .optional(),
  challengesAndSolutions: z
    .array(z.object({ challenge: z.string(), solution: z.string() }))
    .optional(),
  outcome: z.string().optional(),
  creativeDiscipline: z.string().optional(),
  durationLabel: z.string().optional(),
  frameRate: z.string().optional(),
  youtubeEmbedId: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{11}$/)
    .optional(),
  galleryImages: z.array(galleryImageSchema).optional(),
  characterSheets: z.array(characterSheetSchema).optional(),
}).catch({});

export const socialLinksSchema = z.array(
  z.object({
    label: z.string(),
    url: z.string(),
  }),
).catch([]);

export const teamExperienceSchema = z.array(
  z.object({
    company: z.string(),
    role: z.string(),
    location: z.string().optional(),
    period: z.string(),
    highlights: z.array(z.string()).default([]),
  }),
).catch([]);

export const teamAchievementsSchema = z.array(
  z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    metric: z.string().optional(),
    url: z.string().optional(),
  }),
).catch([]);

export const creativeShowcaseSchema = z.object({
  heroHeadline: z
    .string()
    .default("From Concept & Character Rigging to Retention-Ready 2D Films"),
  heroSummary: z
    .string()
    .default(
      "End-to-end 2D narrative animation, custom rigged character systems, storyboarding, and visual brand storytelling engineered for YouTube channels, startups, and IP creators.",
    ),
  metrics: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
        detail: z.string().optional(),
      }),
    )
    .default([]),
  pipelineSteps: z
    .array(
      z.object({
        step: z.string(),
        title: z.string(),
        description: z.string(),
        deliverable: z.string().optional(),
      }),
    )
    .default([]),
  characterVault: z.array(characterSheetSchema).default([]),
}).catch({
  heroHeadline: "From Concept & Character Rigging to Retention-Ready 2D Films",
  heroSummary:
    "End-to-end 2D narrative animation, custom rigged character systems, storyboarding, and visual brand storytelling engineered for YouTube channels, startups, and IP creators.",
  metrics: [],
  pipelineSteps: [],
  characterVault: [],
});

export const marketingClientLogoSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  logoUrl: assetOrUrlSchema,
  websiteUrl: z.string().trim().url().optional().nullable(),
  studio: marketingStudioFilterSchema.default("BOTH"),
  displayOrder: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
});

export const marketingMetricSchema = z.object({
  id: z.string().min(1),
  value: z.string().trim().min(1).max(40),
  label: z.string().trim().min(1).max(160),
  sourceNote: z.string().trim().max(500).optional().default(""),
  studio: marketingStudioFilterSchema.default("BOTH"),
  displayOrder: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
});

export const marketingTestimonialSchema = z.object({
  id: z.string().min(1),
  quote: z.string().trim().min(10).max(1200),
  clientName: z.string().trim().min(1).max(120),
  role: z.string().trim().max(120).optional().default(""),
  company: z.string().trim().max(120).optional().default(""),
  avatarUrl: z.string().trim().optional().nullable(),
  projectSlug: z.string().trim().optional().nullable(),
  studio: marketingStudioFilterSchema.default("BOTH"),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  displayOrder: z.coerce.number().int().min(0).default(0),
});

export const marketingTrustSchema = z
  .object({
    clientLogos: z.array(marketingClientLogoSchema).default([]),
    metrics: z.array(marketingMetricSchema).default([]),
    testimonials: z.array(marketingTestimonialSchema).default([]),
  })
  .catch({
    clientLogos: [],
    metrics: [],
    testimonials: [],
  });

export type MarketingTrustData = z.infer<typeof marketingTrustSchema>;
export type MarketingClientLogo = z.infer<typeof marketingClientLogoSchema>;
export type MarketingMetric = z.infer<typeof marketingMetricSchema>;
export type MarketingTestimonial = z.infer<typeof marketingTestimonialSchema>;
export type MarketingStudioFilter = z.infer<typeof marketingStudioFilterSchema>;

export const brandSettingsSchema = z.object({
  name: z.string().default("Veyomint"),
  domain: z.string().default("https://veyomint.com"),
  positioning: z.string().default("Technology Company & Creator Studio"),
  tagline: z.string().default("Technology × Creativity × Growth"),
  supportingLine: z.string().default("From Idea to Impact"),
  story: z.string().default("Idea -> Product -> Story -> Growth"),
  founder: z
    .object({
      name: z.string(),
      handle: z.string(),
      title: z.string(),
      portfolioUrl: z.string(),
    })
    .optional(),
  socials: z.record(z.string()).default({}),
}).catch({
  name: "Veyomint",
  domain: "https://veyomint.com",
  positioning: "Technology Company & Creator Studio",
  tagline: "Technology × Creativity × Growth",
  supportingLine: "From Idea to Impact",
  story: "Idea -> Product -> Story -> Growth",
  socials: {},
});

export const contactSettingsSchema = z.object({
  businessEmail: z.string().default(VEYOMINT_CONTACT_EMAIL),
  whatsappNumberInternational: z.string().default("917471178742"),
  whatsappDisplayNumber: z.string().default("+91 74711 78742"),
}).catch({
  businessEmail: VEYOMINT_CONTACT_EMAIL,
  whatsappNumberInternational: "917471178742",
  whatsappDisplayNumber: "+91 74711 78742",
});

export type PrivacyPolicyData = z.infer<typeof privacyPolicySchema>;
export type CaseStudyData = z.infer<typeof caseStudySchema>;
export type TeamExperienceItem = z.infer<typeof teamExperienceSchema>[number];
export type TeamAchievementItem = z.infer<typeof teamAchievementsSchema>[number];
export type CreativeShowcaseData = z.infer<typeof creativeShowcaseSchema>;
export type BrandSettingsData = z.infer<typeof brandSettingsSchema>;
export type ContactSettingsData = z.infer<typeof contactSettingsSchema>;

export function getNameInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "VM";
  const last = parts[parts.length - 1];
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

export function formatMinorCurrency(amountMinor: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency.trim() || "INR",
      maximumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
    }).format(amountMinor / 100);
  } catch {
    return `${currency} ${(amountMinor / 100).toFixed(2)}`;
  }
}
