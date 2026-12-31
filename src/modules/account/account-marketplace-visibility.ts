import {
  PlatformCapability,
  type CapabilityStatus,
  type UserRole,
} from "@prisma/client";
import { SIGNUP_APPLY_CAPABILITIES } from "@/modules/account/capabilities.schema";

export type MarketplaceVisibilityUser = { role: UserRole };
export type MarketplaceCapabilityRow = {
  capability: PlatformCapability;
  status: CapabilityStatus;
};

const PARTNER_STATUSES = new Set<CapabilityStatus>([
  "PENDING",
  "REJECTED",
  "REVOKED",
  "ACTIVE",
]);

const PARTNER_CAPS = new Set<PlatformCapability>(SIGNUP_APPLY_CAPABILITIES);

export function hasRelevantPartnerCapability(
  capabilities: MarketplaceCapabilityRow[],
): boolean {
  return capabilities.some(
    (c) => PARTNER_CAPS.has(c.capability) && PARTNER_STATUSES.has(c.status),
  );
}

/** Show in-account partner / application UI (nav, overview). */
export function shouldShowMarketplaceRolesNav(
  user: MarketplaceVisibilityUser,
  capabilities: MarketplaceCapabilityRow[],
): boolean {
  void user;
  return hasRelevantPartnerCapability(capabilities);
}

export function isBuyerOnlyAccount(
  user: MarketplaceVisibilityUser,
  capabilities: MarketplaceCapabilityRow[],
): boolean {
  if (user.role === "SUPER_ADMIN" || user.role === "ACADEMY_ADMIN") {
    return false;
  }
  return !hasRelevantPartnerCapability(capabilities);
}

const SUBMITTED_QUERY_ALIASES = new Set([
  "voice",
  "voice_artist",
  "writer",
  "script_writer",
  "seller",
  "creator",
]);

/** One-time access after Store apply when capability row is not visible yet. */
export function allowApplicationStatusFromSubmitQuery(submitted: string | null | undefined): boolean {
  if (!submitted?.trim()) return false;
  return SUBMITTED_QUERY_ALIASES.has(submitted.trim().toLowerCase());
}

export function canAccessApplicationStatusPage(
  capabilities: MarketplaceCapabilityRow[],
  opts?: { submitted?: string | null },
): boolean {
  if (hasRelevantPartnerCapability(capabilities)) return true;
  return allowApplicationStatusFromSubmitQuery(opts?.submitted);
}

export const PARTNER_APPLY_PATHS: Record<
  (typeof SIGNUP_APPLY_CAPABILITIES)[number],
  string
> = {
  [PlatformCapability.SELLER]: "/store/creators/apply",
  [PlatformCapability.SCRIPT_WRITER]: "/store/script-writers/apply",
  [PlatformCapability.VOICE_ARTIST]: "/store/voice-artists/apply",
};