import type { SessionStatus } from "@prisma/client";

export type ClassSessionTiming = {
  startsAt: Date;
  durationMinutes: number;
  status: SessionStatus;
};

/** End of the scheduled live window (does not change DB status). */
export function classSessionEndsAt(
  session: Pick<ClassSessionTiming, "startsAt" | "durationMinutes">,
): Date {
  return new Date(session.startsAt.getTime() + session.durationMinutes * 60_000);
}

/**
 * Upcoming = SCHEDULED or LIVE while the session window has not ended.
 * Stale LIVE rows stay COMPLETED/CANCELLED in DB; we only hide them from the upcoming list.
 */
export function isUpcomingClassSession(session: ClassSessionTiming, now: Date): boolean {
  if (session.status === "COMPLETED" || session.status === "CANCELLED") {
    return false;
  }
  if (session.status === "SCHEDULED" || session.status === "LIVE") {
    return classSessionEndsAt(session).getTime() > now.getTime();
  }
  return false;
}

export function filterUpcomingClassSessions<T extends ClassSessionTiming>(
  sessions: T[],
  now: Date,
): T[] {
  return sessions
    .filter((s) => isUpcomingClassSession(s, now))
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

export function pickNearestUpcomingClassSession<T extends ClassSessionTiming>(
  sessions: T[],
  now: Date,
): T | null {
  return filterUpcomingClassSessions(sessions, now)[0] ?? null;
}