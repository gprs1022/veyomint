import { z } from "zod";

const httpUrlSchema = z
  .string()
  .trim()
  .url("Enter a valid URL (including https://)")
  .refine(
    (val) => val.startsWith("https://") || val.startsWith("http://"),
    "URL must start with https:// or http://",
  );

const creativeBriefValueSchema = z.union([
  z.string().max(500),
  z.number(),
  z.boolean(),
  z.array(z.string().max(120)).max(20),
]);

export const inquiryMetadataSchema = z
  .object({
    studio: z.string().max(40).optional(),
    serviceSlug: z.string().max(120).optional(),
    productSlug: z.string().max(120).optional(),
    sourcePath: z.string().max(200).optional(),
    buildType: z.string().max(40).optional(),
    timeline: z.string().max(40).optional(),
    creativeProjectType: z.string().max(60).optional(),
    youtubePackageId: z.enum(["autodraft", "basic", "premium", "pro"]).optional(),
    preferredContact: z.enum(["email", "whatsapp"]).optional(),
    creativeBrief: z.record(z.string().max(80), creativeBriefValueSchema).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.creativeBrief) return;
    const size = JSON.stringify(data.creativeBrief).length;
    if (size > 4096) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "creativeBrief metadata is too large",
        path: ["creativeBrief"],
      });
    }
  })
  .default({});

export const createInquirySchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
    email: z.string().trim().email("Enter a valid email address").toLowerCase().optional().or(z.literal("")),
    phone: z.string().trim().max(25).optional().or(z.literal("")),
    inquiryType: z.string().trim().min(2, "Select an inquiry type").max(60),
    budgetTier: z.string().trim().max(60).optional().or(z.literal("")),
    message: z
      .string()
      .trim()
      .min(10, "Please describe your project or issue (at least 10 characters)")
      .max(4000),
    metadata: inquiryMetadataSchema.optional(),
    website: z.string().max(200).optional(), // honeypot
  })
  .superRefine((data, ctx) => {
    const hasEmail = Boolean(data.email?.trim());
    const hasPhone = Boolean(data.phone?.trim());
    if (!hasEmail && !hasPhone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Enter an email address or phone / WhatsApp number",
        path: ["email"],
      });
    }
  });

export const createJobApplicationSchema = z.object({
  applicantName: z
    .string()
    .trim()
    .min(2, "Full name is required")
    .max(100),
  applicantEmail: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .toLowerCase(),
  portfolioUrl: httpUrlSchema,
  message: z.string().trim().max(3000).optional().or(z.literal("")),
  website: z.string().max(200).optional(), // honeypot
});

export type CreateInquiryInput = z.infer<typeof createInquirySchema>;
export type CreateJobApplicationInput = z.infer<typeof createJobApplicationSchema>;
