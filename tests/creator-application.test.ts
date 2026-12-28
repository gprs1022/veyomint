import { describe, expect, it } from "vitest";
import {
  parseExpectedRateMinor,
  slugifyCreatorName,
} from "@/modules/store/creator-application.schema";

describe("creator application helpers", () => {
  it("parses rupee rates to minor units", () => {
    expect(parseExpectedRateMinor("₹250 / min")).toBe(25_000);
    expect(parseExpectedRateMinor("110")).toBe(11_000);
  });

  it("slugifies display names", () => {
    expect(slugifyCreatorName("Pradeep Singh")).toBe("pradeep-singh");
  });
});