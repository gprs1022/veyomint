import { describe, expect, it } from "vitest";
import { PlatformCapability } from "@prisma/client";
import {
  allowApplicationStatusFromSubmitQuery,
  canAccessApplicationStatusPage,
  hasRelevantPartnerCapability,
  isBuyerOnlyAccount,
  shouldShowMarketplaceRolesNav,
} from "@/modules/account/account-marketplace-visibility";

describe("account-marketplace-visibility", () => {
  const buyerOnly = [{ capability: PlatformCapability.BUYER, status: "ACTIVE" as const }];

  it("hides nav for buyer-only account", () => {
    expect(hasRelevantPartnerCapability(buyerOnly)).toBe(false);
    expect(shouldShowMarketplaceRolesNav({ role: "USER" }, buyerOnly)).toBe(false);
    expect(isBuyerOnlyAccount({ role: "USER" }, buyerOnly)).toBe(true);
  });

  it("shows nav when partner capability is pending", () => {
    const caps = [
      ...buyerOnly,
      { capability: PlatformCapability.VOICE_ARTIST, status: "PENDING" as const },
    ];
    expect(shouldShowMarketplaceRolesNav({ role: "USER" }, caps)).toBe(true);
    expect(isBuyerOnlyAccount({ role: "USER" }, caps)).toBe(false);
  });

  it("allows application-status after submit query", () => {
    expect(allowApplicationStatusFromSubmitQuery("voice_artist")).toBe(true);
    expect(canAccessApplicationStatusPage(buyerOnly, { submitted: "voice" })).toBe(true);
    expect(canAccessApplicationStatusPage(buyerOnly, { submitted: "nope" })).toBe(false);
  });

  it("staff without partner caps are not buyer-only for analytics", () => {
    expect(isBuyerOnlyAccount({ role: "SUPER_ADMIN" }, buyerOnly)).toBe(false);
  });
});