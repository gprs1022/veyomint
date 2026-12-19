import { z } from "zod";
import { PublishStatus, StoreAssetCategory, StoreDiscountType } from "@prisma/client";

export const STORE_CATEGORY_LABELS: Record<StoreAssetCategory, string> = {
  CHARACTER_RIG: "Character Rigs",
  PSD_BACKGROUND: "PSD Backgrounds",
  HORROR_BG: "Horror Backgrounds",
  ANIMATION_ASSET: "Animation Assets",
  INTRO_SCENE: "Intro Scenes",
  BUNDLE: "Creator Bundles",
};

export const validateCouponSchema = z.object({
  code: z.string().trim().min(2).max(40).transform((v) => v.toUpperCase()),
  subtotalMinor: z.number().int().min(100),
  existingCouponCode: z.string().trim().optional().nullable(),
});

export const storeCheckoutSchema = z.object({
  assetIds: z.array(z.string().uuid()).min(1).max(25),
  idempotencyKey: z.string().trim().min(8).max(120),
  couponCode: z.string().trim().max(40).optional().nullable(),
  buyerFirstName: z.string().trim().min(2, "First name is required").max(60),
  buyerLastName: z.string().trim().max(60).optional().default(""),
  buyerEmail: z.string().trim().email("Enter a valid email address").toLowerCase(),
  buyerPhone: z.string().trim().min(8, "Phone number is required").max(20),
  buyerState: z.string().trim().max(60).optional().default(""),
  orderNotes: z.string().trim().max(500).optional().default(""),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "Please accept the digital license terms to continue." }),
  }),
});

export const storeVerifyPaymentSchema = z.object({
  orderId: z.string().uuid(),
  providerOrderId: z.string().trim().min(4),
  providerPaymentId: z.string().trim().min(4),
  signature: z.string().trim().min(8),
});

export const licenseVerifySchema = z.object({
  code: z
    .string()
    .trim()
    .min(8, "Enter your 16-character license key")
    .max(32)
    .transform((v) => v.toUpperCase()),
});

export const adminCreateStoreAssetSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/),
  sku: z.string().trim().min(2).max(40).transform((v) => v.toUpperCase()),
  title: z.string().trim().min(3).max(120),
  category: z.nativeEnum(StoreAssetCategory),
  shortDesc: z.string().trim().min(5).max(300),
  descriptionMd: z.string().trim().min(10).max(10000),
  priceMinor: z.number().int().min(100).max(50000000),
  compareAtMinor: z.number().int().min(100).max(50000000).nullable().optional(),
  formatLabel: z.string().trim().min(2).max(80),
  qualityLabel: z.string().trim().max(80).default("4K HD (3840x2160)"),
  fileSizeLabel: z.string().trim().max(40).default(""),
  itemCountLabel: z.string().trim().max(60).default(""),
  thumbnailUrl: z.string().trim().min(1).max(500),
  previewGifUrl: z.string().trim().max(500).nullable().optional(),
  downloadUrlOrKey: z.string().trim().max(500).nullable().optional(),
  maxDownloads: z.number().int().min(1).max(50).default(5),
  badgeText: z.string().trim().max(40).nullable().optional(),
  featured: z.boolean().default(false),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.PUBLISHED),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const adminCreateCouponSchema = z.object({
  code: z.string().trim().min(2).max(40).transform((v) => v.toUpperCase()),
  description: z.string().trim().max(200).default(""),
  discountType: z.nativeEnum(StoreDiscountType),
  discountValue: z.number().int().min(1).max(10000000),
  minOrderMinor: z.number().int().min(0).default(0),
  maxUses: z.number().int().min(1).nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  isActive: z.boolean().default(true),
});

export const adminCreateVoiceArtistSchema = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(80),
  gender: z.string().trim().min(2).max(30),
  languages: z.array(z.string().trim().min(1)).default([]),
  styles: z.array(z.string().trim().min(1)).default([]),
  ratePerMinMinor: z.number().int().min(100),
  avatarUrl: z.string().trim().max(500).nullable().optional(),
  sampleAudioUrl: z.string().trim().max(500).nullable().optional(),
  goodFor: z.string().trim().max(300).default(""),
  isActive: z.boolean().default(true),
});

export const adminCreateScriptWriterSchema = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(80),
  category: z.string().trim().min(2).max(60),
  ratePerScriptMinor: z.number().int().min(100),
  wordCountLabel: z.string().trim().max(40).default("4000 Words"),
  summary: z.string().trim().min(5).max(500),
  avatarUrl: z.string().trim().max(500).nullable().optional(),
  highlights: z.array(z.string().trim().min(1)).default([]),
  samplePages: z.array(z.string().trim().min(1)).default([]),
  couponTag: z.string().trim().max(40).nullable().optional(),
  isActive: z.boolean().default(true),
});
