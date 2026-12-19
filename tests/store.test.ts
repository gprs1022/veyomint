import { describe, expect, it } from "vitest";
import { generateLicenseCode, maskBuyerName } from "@/modules/store/store.service";
import {
  licenseVerifySchema,
  storeCheckoutSchema,
  validateCouponSchema,
} from "@/modules/store/store.schema";

describe("store module utilities and schemas", () => {
  it("generates a 16-char unambiguous license code in XXXX-XXXX-XXXX-XXXX format", () => {
    const code = generateLicenseCode();
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    expect(code).not.toMatch(/[0O1I]/);
  });

  it("masks buyer names cleanly for public license verification", () => {
    expect(maskBuyerName("Pradeep Singh")).toBe("P***** S****");
    expect(maskBuyerName("A K")).toBe("A K");
    expect(maskBuyerName("   ")).toBe("Verified Buyer");
  });

  it("normalizes coupon and license inputs to uppercase", () => {
    expect(
      validateCouponSchema.parse({ code: "  launch20 ", subtotalMinor: 50000 }).code,
    ).toBe("LAUNCH20");
    expect(
      licenseVerifySchema.parse({ code: " abcd-efgh-jklm-npqr " }).code,
    ).toBe("ABCD-EFGH-JKLM-NPQR");
  });

  it("requires explicit terms acceptance on store checkout", () => {
    const res = storeCheckoutSchema.safeParse({
      assetIds: ["11111111-1111-4111-8111-111111111111"],
      idempotencyKey: "vst_test_key_12345",
      buyerFirstName: "Rahul",
      buyerEmail: "rahul@example.com",
      buyerPhone: "9876543210",
      acceptTerms: false,
    });
    expect(res.success).toBe(false);
  });
});
