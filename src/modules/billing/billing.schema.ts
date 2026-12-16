import { z } from "zod";

export const createCheckoutSchema = z.object({
  courseSlug: z.string().trim().min(1, "Course slug is required").max(120),
  batchId: z.string().uuid("Invalid batch ID").optional(),
  idempotencyKey: z
    .string()
    .trim()
    .min(12, "Valid idempotency key is required")
    .max(120),
});

export const verifyCheckoutSchema = z.object({
  orderId: z.string().uuid("Invalid order ID"),
  providerOrderId: z.string().trim().min(1),
  providerPaymentId: z.string().trim().min(1),
  signature: z.string().trim().min(16),
});

export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>;
export type VerifyCheckoutInput = z.infer<typeof verifyCheckoutSchema>;
