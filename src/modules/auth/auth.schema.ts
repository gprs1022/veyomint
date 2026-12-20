import { CustomerRole, PlatformCapability } from "@prisma/client";
import { z } from "zod";

const customerRoleSchema = z.nativeEnum(CustomerRole, {
  errorMap: () => ({ message: "Choose Buyer, Student, or Both." }),
});

/**
 * Validates relative same-origin redirect targets to prevent open-redirect attacks.
 * Rejects protocol-relative URLs (`//evil.com`), backslashes (`/\evil.com`), and absolute URLs.
 */
export function sanitizeCallbackUrl(raw: string | null | undefined, fallback = "/academy/dashboard"): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!/^\/(?![\\/])/.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be 80 characters or fewer"),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be 128 characters or fewer"),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number is too long")
    .optional()
    .or(z.literal("")),
  customerRole: customerRoleSchema,
  optionalApplies: z
    .array(
      z.enum([
        PlatformCapability.SELLER,
        PlatformCapability.SCRIPT_WRITER,
        PlatformCapability.VOICE_ARTIST,
      ]),
    )
    .max(3)
    .optional(),
  callbackUrl: z.string().optional(),
}).strict();

export const updateInterestsSchema = z.object({
  customerRole: customerRoleSchema,
}).strict();

export const googleSignInSchema = z.object({
  credential: z.string().min(20, "Missing Google credential"),
  customerRole: z.nativeEnum(CustomerRole).optional(),
  callbackUrl: z.string().optional(),
}).strict();

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required").max(128),
  callbackUrl: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, "Invalid or expired reset token"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be 128 characters or fewer"),
});

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(16, "Invalid or expired verification token"),
});

export const resendVerificationSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  callbackUrl: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type UpdateInterestsInput = z.infer<typeof updateInterestsSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
