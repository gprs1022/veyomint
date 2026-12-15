import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError } from "@/lib/http";

const mockRequireEnrolledStudent = vi.fn();
const mockCourseFindUnique = vi.fn();
const mockCommunityFindUnique = vi.fn();
const mockClassFindMany = vi.fn();

vi.mock("@/lib/auth/guards", () => ({
  requireEnrolledStudent: (courseId: string) => mockRequireEnrolledStudent(courseId),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    course: { findUnique: (...args: unknown[]) => mockCourseFindUnique(...args) },
    courseCommunityLink: {
      findUnique: (...args: unknown[]) => mockCommunityFindUnique(...args),
    },
    classSession: { findMany: (...args: unknown[]) => mockClassFindMany(...args) },
  },
}));

import { getEnrolledCourseWorkspace } from "@/modules/academy/academy.repo";

describe("Academy workspace gating", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("blocks unenrolled or revoked students before querying community or class links", async () => {
    mockCourseFindUnique.mockResolvedValue({
      id: "course-1",
      slug: "2d-animation",
      title: "2D Animation",
      subtitle: "Learn 2D",
      durationLabel: "8 Weeks",
      scheduleSummary: "Mon/Wed/Fri",
      instructorName: "Pradeep Singh",
      modules: [],
    });
    mockRequireEnrolledStudent.mockRejectedValue(new ForbiddenError("Not enrolled"));

    await expect(getEnrolledCourseWorkspace("2d-animation")).rejects.toBeInstanceOf(
      ForbiddenError,
    );
    expect(mockCommunityFindUnique).not.toHaveBeenCalled();
    expect(mockClassFindMany).not.toHaveBeenCalled();
  });

  it("returns WhatsApp, Telegram, and class sessions for ACTIVE enrolled students", async () => {
    mockCourseFindUnique.mockResolvedValue({
      id: "course-1",
      slug: "2d-animation",
      title: "2D Animation",
      subtitle: "Learn 2D",
      durationLabel: "8 Weeks",
      scheduleSummary: "Mon/Wed/Fri",
      instructorName: "Pradeep Singh",
      modules: [],
    });
    mockRequireEnrolledStudent.mockResolvedValue({
      sessionId: "sess-1",
      user: { id: "stu-1", name: "Ananya", email: "ananya@example.com", role: "STUDENT" },
    });
    mockCommunityFindUnique.mockResolvedValue({
      whatsappInviteUrl: "https://chat.whatsapp.com/secret-invite",
      telegramInviteUrl: "https://t.me/+secret-invite",
      communityNotes: "Introduce yourself in #intros",
      rotatedAt: null,
    });
    mockClassFindMany.mockResolvedValue([
      {
        id: "cls-1",
        title: "Session 1: Timing & Spacing",
        description: null,
        startsAt: new Date("2026-12-20T14:30:00Z"),
        durationMinutes: 60,
        platform: "GOOGLE_MEET",
        meetingUrl: "https://meet.google.com/abc-defg-hij",
        passcode: null,
        recordingUrl: null,
        resourcesUrl: null,
        status: "SCHEDULED",
      },
    ]);

    const workspace = await getEnrolledCourseWorkspace("2d-animation");
    expect(workspace.community.whatsappInviteUrl).toContain("whatsapp.com");
    expect(workspace.community.telegramInviteUrl).toContain("t.me");
    expect(workspace.classSessions).toHaveLength(1);
    expect(workspace.classSessions[0]?.meetingUrl).toContain("meet.google.com");
  });
});
