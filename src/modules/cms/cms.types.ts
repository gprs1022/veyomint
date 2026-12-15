import { z } from "zod";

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
  contactEmail: z.string().default("gprspradeep@gmail.com"),
  coppaCompliant: z.boolean().default(false),
  gdprCompliant: z.boolean().default(true),
});

export const productFaqSchema = z.array(
  z.object({
    question: z.string(),
    answer: z.string(),
  }),
).catch([]);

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
}).catch({});

export const socialLinksSchema = z.array(
  z.object({
    label: z.string(),
    url: z.string(),
  }),
).catch([]);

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
  businessEmail: z.string().default("gprspradeep@gmail.com"),
  whatsappNumberInternational: z.string().default("917471178742"),
  whatsappDisplayNumber: z.string().default("+91 74711 78742"),
}).catch({
  businessEmail: "gprspradeep@gmail.com",
  whatsappNumberInternational: "917471178742",
  whatsappDisplayNumber: "+91 74711 78742",
});

export type PrivacyPolicyData = z.infer<typeof privacyPolicySchema>;
export type CaseStudyData = z.infer<typeof caseStudySchema>;
export type BrandSettingsData = z.infer<typeof brandSettingsSchema>;
export type ContactSettingsData = z.infer<typeof contactSettingsSchema>;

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
