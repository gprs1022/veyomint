import { CustomerRole, UserRole } from "@prisma/client";
import { z } from "zod";

function optionalBooleanQuery(value: unknown): boolean | undefined {
  if (value === "true" || value === true) return true;
  if (value === "false" || value === false) return false;
  return undefined;
}

function optionalEmailVerifiedQuery(value: unknown): "verified" | "unverified" | undefined {
  if (value === "verified" || value === "unverified") return value;
  return undefined;
}

export const superAdminUsersListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  q: z.string().trim().max(200).optional(),
  staffRole: z.nativeEnum(UserRole).optional(),
  customerRole: z.nativeEnum(CustomerRole).optional(),
  isActive: z.preprocess(optionalBooleanQuery, z.boolean().optional()),
  emailVerified: z.preprocess(optionalEmailVerifiedQuery, z.enum(["verified", "unverified"]).optional()),
});

export const patchUserStatusSchema = z.object({
  isActive: z.boolean(),
  reason: z.string().trim().min(3).max(500),
  expectedUpdatedAt: z.string().datetime(),
});

export const revokeUserSessionsSchema = z.object({
  reason: z.string().trim().min(3).max(500),
});

/** @deprecated Use list query `q` — kept for Super Admin portal email search. */
export const superAdminLegacyEmailSearchSchema = z.object({
  email: z.string().trim().min(3).max(200),
});