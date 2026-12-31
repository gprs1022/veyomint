import { describe, expect, it } from "vitest";
import {
  isAnimationLeadInstructor,
  resolveCourseInstructorName,
} from "@/modules/academy/academy.instructor";
import {
  academyCourseDiscountPercent,
  resolveCourseListPriceMinor,
} from "@/modules/academy/academy-pricing";

describe("resolveCourseListPriceMinor", () => {
  it("prefers DB value when present", () => {
    expect(resolveCourseListPriceMinor("any-slug", 500000)).toBe(500000);
  });

  it("falls back to seeded slug map", () => {
    expect(resolveCourseListPriceMinor("2d-character-animation-fundamentals")).toBe(399900);
  });
});

describe("academyCourseDiscountPercent", () => {
  it("returns zero when list price is missing or not higher than sale", () => {
    expect(academyCourseDiscountPercent(299900, null)).toBe(0);
    expect(academyCourseDiscountPercent(299900, 299900)).toBe(0);
    expect(academyCourseDiscountPercent(299900, 200000)).toBe(0);
  });

  it("rounds percent off list price", () => {
    expect(academyCourseDiscountPercent(299900, 399900)).toBe(25);
  });
});

describe("resolveCourseInstructorName", () => {
  it("prefers custom instructor names over animation default", () => {
    expect(resolveCourseInstructorName("animation", "Veyomint QA")).toBe("Veyomint QA");
    expect(isAnimationLeadInstructor("Veyomint QA")).toBe(false);
  });

  it("falls back to lead animation instructor when DB name empty", () => {
    const name = resolveCourseInstructorName("animation", "");
    expect(name).toContain("Sandeep Singh");
    expect(isAnimationLeadInstructor("")).toBe(true);
  });
});