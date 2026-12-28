import { describe, expect, it } from "vitest";
import { PublishStatus } from "@prisma/client";
import { marketingTrustSchema } from "@/modules/cms/cms.types";
import { selectPublishedMarketingTrust } from "@/modules/cms/cms.repo";

describe("marketing trust CMS", () => {
  it("parses empty marketing trust setting", () => {
    const data = marketingTrustSchema.parse({});
    expect(data.clientLogos).toEqual([]);
    expect(data.metrics).toEqual([]);
    expect(data.testimonials).toEqual([]);
  });

  it("filters published rows and studio scope", () => {
    const data = marketingTrustSchema.parse({
      clientLogos: [
        {
          id: "a",
          name: "Tech Co",
          logoUrl: "/logo.png",
          studio: "TECHNOLOGY",
          displayOrder: 0,
          status: PublishStatus.PUBLISHED,
        },
        {
          id: "b",
          name: "Creative Co",
          logoUrl: "/logo2.png",
          studio: "CREATIVE",
          displayOrder: 0,
          status: PublishStatus.PUBLISHED,
        },
      ],
      metrics: [
        {
          id: "m1",
          value: "4",
          label: "Apps shipped",
          studio: "TECHNOLOGY",
          displayOrder: 0,
          status: PublishStatus.PUBLISHED,
        },
      ],
      testimonials: [
        {
          id: "t1",
          quote: "Clear delivery and strong engineering communication throughout.",
          clientName: "Verified Client",
          studio: "TECHNOLOGY",
          status: PublishStatus.DRAFT,
          displayOrder: 0,
        },
        {
          id: "t2",
          quote: "Beautiful animation work and a team that understood our story from day one.",
          clientName: "Creative Client",
          studio: "CREATIVE",
          status: PublishStatus.PUBLISHED,
          displayOrder: 1,
        },
        {
          id: "t3",
          quote: "They shipped our platform on time and kept us in the loop every sprint.",
          clientName: "Tech Client",
          studio: "TECHNOLOGY",
          status: PublishStatus.PUBLISHED,
          displayOrder: 0,
        },
      ],
    });

    const tech = selectPublishedMarketingTrust(data, "TECHNOLOGY");
    expect(tech.clientLogos.map((l) => l.id)).toEqual(["a"]);
    expect(tech.metrics).toHaveLength(1);
    expect(tech.testimonials.map((t) => t.id)).toEqual(["t3"]);

    const creative = selectPublishedMarketingTrust(data, "CREATIVE");
    expect(creative.testimonials.map((t) => t.id)).toEqual(["t2"]);

    const all = selectPublishedMarketingTrust(data);
    expect(all.clientLogos).toHaveLength(2);
    expect(all.testimonials.map((t) => t.id)).toEqual(["t3", "t2"]);
  });
});