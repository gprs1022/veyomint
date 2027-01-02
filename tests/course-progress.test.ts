import { describe, expect, it } from "vitest";
import {
  attendanceSummaryText,
  computeCourseProgress,
  continueLearningHref,
  continueLearningLabel,
  pickContinueLearningTarget,
} from "@/modules/academy/course-progress";

const modules = [
  {
    lessons: [{ id: "l1" }, { id: "l2" }, { id: "l3" }],
  },
  {
    lessons: [{ id: "l4" }],
  },
];

describe("computeCourseProgress", () => {
  it("handles zero lessons", () => {
    expect(computeCourseProgress([], [])).toEqual({
      completedCount: 0,
      totalLessons: 0,
      percent: null,
    });
  });

  it("handles zero completed", () => {
    expect(computeCourseProgress(modules, [])).toEqual({
      completedCount: 0,
      totalLessons: 4,
      percent: 0,
    });
  });

  it("counts partial completion", () => {
    expect(computeCourseProgress(modules, ["l1", "l3"])).toEqual({
      completedCount: 2,
      totalLessons: 4,
      percent: 50,
    });
  });

  it("ignores duplicate and out-of-scope completion ids", () => {
    expect(computeCourseProgress(modules, ["l1", "l1", "ghost"])).toEqual({
      completedCount: 1,
      totalLessons: 4,
      percent: 25,
    });
  });

  it("caps at 100% when fully complete", () => {
    expect(computeCourseProgress(modules, ["l1", "l2", "l3", "l4"])).toEqual({
      completedCount: 4,
      totalLessons: 4,
      percent: 100,
    });
  });
});

describe("attendanceSummaryText", () => {
  it("uses empty copy when no records", () => {
    expect(attendanceSummaryText({ present: 0, totalRecords: 0 })).toBe(
      "No attendance recorded yet.",
    );
  });

  it("distinguishes zero present with records", () => {
    expect(attendanceSummaryText({ present: 0, totalRecords: 3 })).toBe(
      "0 of 3 marked sessions present",
    );
  });
});

describe("continue learning", () => {
  it("picks first incomplete lesson in order", () => {
    const target = pickContinueLearningTarget(modules, ["l1"]);
    expect(target).toEqual({ kind: "lesson", lessonId: "l2" });
    expect(continueLearningHref("my-course", target)).toBe(
      "/academy/dashboard/my-course#lesson-l2",
    );
    expect(continueLearningLabel(target)).toBe("Continue learning");
  });

  it("uses review when all lessons complete", () => {
    const target = pickContinueLearningTarget(modules, ["l1", "l2", "l3", "l4"]);
    expect(target).toEqual({ kind: "review" });
    expect(continueLearningLabel(target)).toBe("Review course");
  });

  it("opens course when no lessons", () => {
    const target = pickContinueLearningTarget([], []);
    expect(target).toEqual({ kind: "open" });
    expect(continueLearningLabel(target)).toBe("Open course");
  });
});