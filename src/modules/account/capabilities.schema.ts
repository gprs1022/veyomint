import { CustomerRole, PlatformCapability } from "@prisma/client";
import { z } from "zod";

export const SIGNUP_APPLY_CAPABILITIES = [
  PlatformCapability.SELLER,
  PlatformCapability.SCRIPT_WRITER,
  PlatformCapability.VOICE_ARTIST,
] as const;

export const signupApplyCapabilitySchema = z.enum([
  PlatformCapability.SELLER,
  PlatformCapability.SCRIPT_WRITER,
  PlatformCapability.VOICE_ARTIST,
]);

export const applyCapabilitySchema = z
  .object({
    capability: signupApplyCapabilitySchema,
    payload: z.record(z.unknown()).optional(),
  })
  .strict();

export const patchCapabilityDecisionSchema = z
  .object({
    capability: z.nativeEnum(PlatformCapability),
    decision: z.enum(["APPROVE", "REJECT", "REVOKE"]),
    rejectionReason: z.string().trim().max(500).optional(),
  })
  .strict();

export function customerRoleToSignupCapabilities(customerRole: CustomerRole): {
  active: PlatformCapability[];
} {
  const active: PlatformCapability[] = [PlatformCapability.BUYER];
  if (customerRole === CustomerRole.STUDENT || customerRole === CustomerRole.BOTH) {
    active.push(PlatformCapability.STUDENT);
  }
  return { active };
}

export function deriveCustomerRoleFromActiveCapabilities(
  caps: { capability: PlatformCapability; status: string }[],
): CustomerRole | null {
  const active = new Set(
    caps.filter((c) => c.status === "ACTIVE").map((c) => c.capability),
  );
  const buyer = active.has(PlatformCapability.BUYER);
  const student = active.has(PlatformCapability.STUDENT);
  if (buyer && student) return CustomerRole.BOTH;
  if (student) return CustomerRole.STUDENT;
  if (buyer) return CustomerRole.BUYER;
  return null;
}

export const CAPABILITY_LABELS: Record<PlatformCapability, string> = {
  [PlatformCapability.BUYER]: "Buyer",
  [PlatformCapability.STUDENT]: "Student",
  [PlatformCapability.SELLER]: "Seller",
  [PlatformCapability.SCRIPT_WRITER]: "Story Writer",
  [PlatformCapability.VOICE_ARTIST]: "Voice Artist",
  [PlatformCapability.CLIENT]: "Client",
};