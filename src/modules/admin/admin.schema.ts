import { z } from "zod";
import {
  InquiryStatus,
  PublishStatus,
  SessionPlatform,
  SessionStatus,
  StudioType,
} from "@prisma/client";

const optionalHttpUrl = z
  .string()
  .trim()
  .url("Enter a valid URL starting with https:// or http://")
  .refine((v) => v.startsWith("https://") || v.startsWith("http://"), "Must be HTTP(S) URL")
  .optional()
  .or(z.literal(""));

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only");

export const paginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().uuid().optional(),
});

export const upsertServiceSchema = z.object({
  slug: slugSchema,
  studio: z.nativeEnum(StudioType),
  title: z.string().trim().min(2).max(140),
  shortDesc: z.string().trim().min(5).max(400),
  fullDesc: z.string().trim().min(10).max(5000),
  targetAudience: z.string().trim().min(2).max(500),
  typicalProblem: z.string().trim().min(2).max(500),
  deliverables: z.array(z.string().trim().min(1)).default([]),
  toolsAndTech: z.array(z.string().trim().min(1)).default([]),
  iconName: z.string().trim().min(1).max(60).default("Code2"),
  badge: z.string().trim().max(60).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
});

export const upsertProductSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(140),
  packageName: z.string().trim().max(160).optional().nullable(),
  tagline: z.string().trim().min(2).max(200),
  shortDescription: z.string().trim().min(5).max(400),
  description: z.string().trim().min(10).max(5000),
  category: z.enum(["game", "utility", "tool", "creative"]),
  productStatus: z.enum(["live", "beta", "coming-soon"]),
  platforms: z.array(z.string().trim().min(1)).default(["android"]),
  iconUrl: z.string().trim().min(1),
  screenshots: z.array(z.string().trim().min(1)).default([]),
  featureGraphic: z.string().trim().optional().nullable(),
  playStoreUrl: optionalHttpUrl.nullable(),
  appStoreUrl: optionalHttpUrl.nullable(),
  webAppUrl: optionalHttpUrl.nullable(),
  version: z.string().trim().max(40).optional().nullable(),
  features: z.array(z.string().trim().min(1)).default([]),
  privacyPolicy: z.record(z.unknown()).default({}),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
  supportEmail: z.string().trim().email(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
});

export const upsertProjectSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(2).max(160),
  category: z.enum(["apps", "websites", "animation"]),
  studio: z.nativeEnum(StudioType),
  attribution: z.string().trim().min(2).max(100),
  headline: z.string().trim().min(5).max(300),
  summary: z.string().trim().min(10).max(3000),
  featured: z.boolean().default(false),
  platforms: z.array(z.string().trim().min(1)).default([]),
  technologies: z.array(z.string().trim().min(1)).default([]),
  year: z.string().trim().min(4).max(20),
  coverImageUrl: z.string().trim().min(1),
  caseStudy: z.record(z.unknown()).default({}),
  publicUrl: optionalHttpUrl.nullable(),
  demoVideoUrl: optionalHttpUrl.nullable(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
});

export const upsertBlogPostSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(3).max(200),
  category: z.enum(["article", "tutorial", "breakdown"]),
  tags: z.array(z.string().trim().min(1)).default([]),
  excerpt: z.string().trim().min(10).max(500),
  contentMarkdown: z.string().trim().min(20),
  readingTimeMinutes: z.coerce.number().int().min(1).max(120).default(4),
  coverImageUrl: z.string().trim().optional().nullable(),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
});

export const upsertTeamMemberSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(140),
  department: z.string().trim().min(2).max(100),
  specialization: z.string().trim().max(240).optional().nullable(),
  location: z.string().trim().max(160).optional().nullable(),
  bio: z.string().trim().min(10).max(2500),
  avatarUrl: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (v.startsWith("/") && !v.startsWith("//")) || v.startsWith("https://") || v.startsWith("http://"),
      "Avatar must be a local /path or http(s):// URL",
    )
    .optional()
    .nullable(),
  capabilities: z.array(z.string().trim().min(1).max(100)).default([]),
  socialLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        url: z
          .string()
          .trim()
          .url("Enter a valid URL starting with https:// or http://")
          .refine((v) => v.startsWith("https://") || v.startsWith("http://"), "Must be HTTP(S) URL"),
      }),
    )
    .default([]),
  experience: z
    .array(
      z.object({
        company: z.string().trim().min(1).max(140),
        role: z.string().trim().min(1).max(140),
        location: z.string().trim().max(140).optional(),
        period: z.string().trim().min(1).max(100),
        highlights: z.array(z.string().trim().min(1).max(400)).default([]),
      }),
    )
    .default([]),
  achievements: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(180),
        subtitle: z.string().trim().max(180).optional(),
        metric: z.string().trim().max(140).optional(),
        url: z
          .string()
          .trim()
          .url("Enter a valid URL starting with https:// or http://")
          .refine((v) => v.startsWith("https://") || v.startsWith("http://"), "Must be HTTP(S) URL")
          .optional()
          .or(z.literal("")),
      }),
    )
    .default([]),
  sortOrder: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.PUBLISHED),
});

export const upsertJobPostingSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(2).max(160),
  department: z.string().trim().min(2).max(100),
  locationType: z.string().trim().min(2).max(60),
  employmentType: z.string().trim().min(2).max(60),
  descriptionMd: z.string().trim().min(20),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
});

export const upsertFaqSchema = z.object({
  scope: z.enum(["general", "studio", "academy"]).default("general"),
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(3000),
  sortOrder: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.PUBLISHED),
});

export const updateSiteSettingSchema = z.object({
  key: z.enum(["brand", "contact", "academy_settings", "creative_showcase", "marketing_trust"]),
  value: z.record(z.unknown()),
});

export const updateInquiryStatusSchema = z.object({
  status: z.nativeEnum(InquiryStatus),
  adminNotes: z.string().trim().max(2000).optional().nullable(),
});

export const upsertCourseSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(3).max(180),
  subtitle: z.string().trim().min(5).max(400),
  descriptionMd: z.string().trim().min(10),
  category: z.string().trim().min(2).max(60).default("animation"),
  level: z.string().trim().min(2).max(80).default("Beginner to Intermediate"),
  thumbnailUrl: z.string().trim().min(1).default("/banner.png"),
  previewVideoUrl: optionalHttpUrl.nullable(),
  priceMinor: z.coerce.number().int().min(0),
  currency: z.string().trim().length(3).toUpperCase().default("INR"),
  durationLabel: z.string().trim().min(2).max(100),
  scheduleSummary: z.string().trim().min(2).max(160),
  instructorName: z.string().trim().min(2).max(120),
  isEnrollmentOpen: z.boolean().default(true),
  maxSeats: z.coerce.number().int().positive().nullable().optional(),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const updateCommunityLinksSchema = z.object({
  whatsappInviteUrl: optionalHttpUrl.nullable(),
  telegramInviteUrl: optionalHttpUrl.nullable(),
  communityNotes: z.string().trim().max(1000).optional().nullable(),
  rotate: z.boolean().default(false),
});

export const upsertClassSessionSchema = z.object({
  courseId: z.string().uuid(),
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().max(2000).optional().nullable(),
  startsAt: z.coerce.date(),
  durationMinutes: z.coerce.number().int().min(5).max(600).default(60),
  platform: z.nativeEnum(SessionPlatform).default(SessionPlatform.GOOGLE_MEET),
  meetingUrl: optionalHttpUrl.nullable(),
  passcode: z.string().trim().max(60).optional().nullable(),
  recordingUrl: optionalHttpUrl.nullable(),
  resourcesUrl: optionalHttpUrl.nullable(),
  isPublished: z.boolean().default(true),
  status: z.nativeEnum(SessionStatus).default(SessionStatus.SCHEDULED),
});

export const manualEnrollmentSchema = z.object({
  userEmail: z.string().trim().email().toLowerCase(),
  courseId: z.string().uuid(),
  action: z.enum(["GRANT", "REVOKE"]),
  reason: z.string().trim().min(3, "Reason is required for audit logs").max(300),
});
