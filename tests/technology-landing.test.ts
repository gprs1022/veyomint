import { describe, expect, it } from "vitest";
import { resolveKagazGoFeaturedCopy } from "@/modules/technology/kagazgo-featured.copy";
import { pickBuiltByProducts } from "@/modules/technology/technology-products";
import { resolveActiveAvailabilityLabel } from "@/modules/technology/technology-availability";

describe("pickBuiltByProducts", () => {
  const row = (slug: string) => ({
    slug,
    name: slug,
    tagline: "",
    shortDescription: "",
    iconUrl: "/icon.png",
    featureGraphic: null,
    playStoreUrl: null,
    productStatus: "live",
  });

  it("prefers kagazgo and zingqr order", () => {
    const picked = pickBuiltByProducts([row("road-rush"), row("zingqr"), row("kagazgo")]);
    expect(picked.map((p) => p.slug)).toEqual(["kagazgo", "zingqr"]);
  });

  it("falls back to first products when preferred slugs missing", () => {
    const picked = pickBuiltByProducts([row("a"), row("b")]);
    expect(picked).toHaveLength(2);
  });
});

describe("resolveKagazGoFeaturedCopy", () => {
  it("uses CMS short description when product present", () => {
    const copy = resolveKagazGoFeaturedCopy({ shortDescription: "From DB", tagline: "t" });
    expect(copy.built).toBe("From DB");
  });

  it("keeps static fallback when product null", () => {
    const copy = resolveKagazGoFeaturedCopy(null);
    expect(copy.proof).toContain("In-house");
  });
});

describe("resolveActiveAvailabilityLabel", () => {
  it("hides expired pill", () => {
    expect(
      resolveActiveAvailabilityLabel(
        { availabilityLabel: "2 slots open", expiresAt: "2020-01-01T00:00:00.000Z" },
        new Date("2026-01-01"),
      ),
    ).toBeNull();
  });

  it("shows active label", () => {
    expect(resolveActiveAvailabilityLabel({ availabilityLabel: "Booking Q1 builds" })).toBe("Booking Q1 builds");
  });
});