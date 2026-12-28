import { describe, expect, it } from "vitest";
import {
  PRODUCTION_COMPARISON,
  YOUTUBE_PACKAGES,
} from "@/modules/creative/creative-pricing.data";

describe("creative YouTube packages", () => {
  it("lists four plans with Premium recommended", () => {
    expect(YOUTUBE_PACKAGES).toHaveLength(4);
    const premium = YOUTUBE_PACKAGES.find((p) => p.id === "premium");
    expect(premium?.recommended).toBe(true);
    expect(premium?.priceLabel).toBe("₹99,999");
  });

  it("production matrix uses 25 min episodes", () => {
    const duration = PRODUCTION_COMPARISON.rows.find((r) => r.label === "Video duration");
    expect(duration?.values.basic).toBe("25 min");
    const count = PRODUCTION_COMPARISON.rows.find((r) => r.label === "Long-form videos");
    expect(count?.values.premium).toBe("6");
  });
});