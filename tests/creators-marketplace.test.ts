import { describe, expect, it } from "vitest";
import { filterMarketplaceCreators } from "@/modules/store/creators-marketplace";
import type { MarketplaceCreator } from "@/modules/store/creators-marketplace";

const row = (role: MarketplaceCreator["role"], id: string): MarketplaceCreator => ({
  id,
  slug: id,
  name: id,
  role,
  roleLabel: role,
  niche: "x",
  rateLabel: "₹1",
  turnaroundLabel: "t",
  avatarUrl: null,
  verified: true,
  hireHref: "/contact?studio=creative",
});

describe("filterMarketplaceCreators", () => {
  it("filters by role or returns all", () => {
    const creators = [row("voice_artist", "v"), row("script_writer", "s")];
    expect(filterMarketplaceCreators(creators, "all")).toHaveLength(2);
    expect(filterMarketplaceCreators(creators, "voice_artist").map((c) => c.id)).toEqual(["v"]);
  });
});