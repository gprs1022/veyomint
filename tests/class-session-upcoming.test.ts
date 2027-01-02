import { describe, expect, it } from "vitest";
import {
  classSessionEndsAt,
  filterUpcomingClassSessions,
  isUpcomingClassSession,
  pickNearestUpcomingClassSession,
} from "@/modules/academy/class-session-upcoming";

const ref = new Date("2026-06-15T12:00:00.000Z");

function session(
  status: "SCHEDULED" | "LIVE" | "COMPLETED" | "CANCELLED",
  startsAt: Date,
  durationMinutes = 60,
) {
  return { id: startsAt.toISOString(), status, startsAt, durationMinutes };
}

describe("class-session-upcoming", () => {
  it("computes end time from start + duration", () => {
    const start = new Date("2026-06-15T10:00:00.000Z");
    expect(classSessionEndsAt({ startsAt: start, durationMinutes: 90 }).toISOString()).toBe(
      "2026-06-15T11:30:00.000Z",
    );
  });

  it("excludes past SCHEDULED session", () => {
    const past = session("SCHEDULED", new Date("2026-06-15T10:00:00.000Z"));
    expect(isUpcomingClassSession(past, ref)).toBe(false);
  });

  it("includes future SCHEDULED session", () => {
    const future = session("SCHEDULED", new Date("2026-06-15T14:00:00.000Z"));
    expect(isUpcomingClassSession(future, ref)).toBe(true);
  });

  it("includes LIVE session still within window", () => {
    const live = session("LIVE", new Date("2026-06-15T11:30:00.000Z"));
    expect(isUpcomingClassSession(live, ref)).toBe(true);
  });

  it("excludes stale LIVE session after window ends", () => {
    const stale = session("LIVE", new Date("2026-06-15T10:00:00.000Z"));
    expect(isUpcomingClassSession(stale, ref)).toBe(false);
  });

  it("excludes COMPLETED and CANCELLED", () => {
    expect(
      isUpcomingClassSession(session("COMPLETED", new Date("2026-06-15T14:00:00.000Z")), ref),
    ).toBe(false);
    expect(
      isUpcomingClassSession(session("CANCELLED", new Date("2026-06-15T14:00:00.000Z")), ref),
    ).toBe(false);
  });

  it("treats session starting at now as upcoming when duration remains", () => {
    const atNow = session("SCHEDULED", new Date(ref));
    expect(isUpcomingClassSession(atNow, ref)).toBe(true);
  });

  it("excludes session whose end time equals now", () => {
    const ending = session("LIVE", new Date("2026-06-15T11:00:00.000Z"), 60);
    expect(classSessionEndsAt(ending).getTime()).toBe(ref.getTime());
    expect(isUpcomingClassSession(ending, ref)).toBe(false);
  });

  it("sorts upcoming chronologically", () => {
    const list = [
      session("SCHEDULED", new Date("2026-06-15T18:00:00.000Z")),
      session("SCHEDULED", new Date("2026-06-15T13:00:00.000Z")),
      session("LIVE", new Date("2026-06-15T11:30:00.000Z")),
    ];
    const upcoming = filterUpcomingClassSessions(list, ref);
    expect(upcoming.map((s) => s.startsAt.toISOString())).toEqual([
      "2026-06-15T11:30:00.000Z",
      "2026-06-15T13:00:00.000Z",
      "2026-06-15T18:00:00.000Z",
    ]);
  });

  it("returns empty list when nothing is upcoming", () => {
    const list = [
      session("COMPLETED", new Date("2026-06-15T08:00:00.000Z")),
      session("SCHEDULED", new Date("2026-06-15T10:00:00.000Z")),
    ];
    expect(filterUpcomingClassSessions(list, ref)).toEqual([]);
  });

  it("pickNearest returns first upcoming session", () => {
    const list = [
      session("SCHEDULED", new Date("2026-06-15T18:00:00.000Z")),
      session("SCHEDULED", new Date("2026-06-15T13:00:00.000Z")),
    ];
    const nearest = pickNearestUpcomingClassSession(list, ref);
    expect(nearest?.startsAt.toISOString()).toBe("2026-06-15T13:00:00.000Z");
  });
});