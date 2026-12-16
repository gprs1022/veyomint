import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError } from "@/lib/http";

const mockRequireEnrolledStudent = vi.fn();
const mockCourseFindUnique = vi.fn();
const mockEnrollmentFindUnique = vi.fn();
const mockCommunityFindUnique = vi.fn();
const mockClassFindMany = vi.fn();
const mockMaterialFindMany = vi.fn();
const mockAttendanceFindMany = vi.fn();
const mockAssignmentFindMany = vi.fn();
const mockAssessmentFindMany = vi.fn();
const mockCertificateFindUnique = vi.fn();
const mockAnnouncementFindMany = vi.fn();

vi.mock("@/lib/auth/guards", () => ({
  requireEnrolledStudent: (courseId: string) => mockRequireEnrolledStudent(courseId),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    course: { findUnique: (...args: unknown[]) => mockCourseFindUnique(...args) },
    enrollment: { findUnique: (...args: unknown[]) => mockEnrollmentFindUnique(...args) },
    courseCommunityLink: {
      findUnique: (...args: unknown[]) => mockCommunityFindUnique(...args),
    },
    classSession: { findMany: (...args: unknown[]) => mockClassFindMany(...args) },
    lessonProgress: { findMany: vi.fn().mockResolvedValue([]) },
    studyMaterial: { findMany: (...args: unknown[]) => mockMaterialFindMany(...args) },
    attendanceRecord: { findMany: (...args: unknown[]) => mockAttendanceFindMany(...args) },
    assignment: { findMany: (...args: unknown[]) => mockAssignmentFindMany(...args) },
    assessment: { findMany: (...args: unknown[]) => mockAssessmentFindMany(...args) },
    certificate: { findUnique: (...args: unknown[]) => mockCertificateFindUnique(...args) },
    announcement: { findMany: (...args: unknown[]) => mockAnnouncementFindMany(...args) },
  },
}));

import { getEnrolledCourseWorkspace } from "@/modules/academy/academy.repo";

describe("Academy workspace gating", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMaterialFindMany.mockResolvedValue([]);
    mockAttendanceFindMany.mockResolvedValue([]);
    mockAssignmentFindMany.mockResolvedValue([]);
    mockAssessmentFindMany.mockResolvedValue([]);
    mockCertificateFindUnique.mockResolvedValue(null);
    mockAnnouncementFindMany.mockResolvedValue([]);
  });

  it("blocks unenrolled or revoked students before querying community or class links", async () => {
    mockCourseFindUnique.mockResolvedValue({
      id: "course-1",
      academyId: "acad-1",
      slug: "2d-animation",
      title: "2D Animation",
      subtitle: "Learn 2D",
      durationLabel: "8 Weeks",
      scheduleSummary: "Mon/Wed/Fri",
      instructorName: "Pradeep Singh",
      academy: { id: "acad-1", slug: "veyomint", name: "Veyomint Academy", tagline: null, logoUrl: null },
      modules: [],
    });
    mockRequireEnrolledStudent.mockRejectedValue(new ForbiddenError("Not enrolled"));

    await expect(getEnrolledCourseWorkspace("2d-animation")).rejects.toBeInstanceOf(
      ForbiddenError,
    );
    expect(mockCommunityFindUnique).not.toHaveBeenCalled();
    expect(mockClassFindMany).not.toHaveBeenCalled();
  });

  it("returns WhatsApp, Telegram, batch context, and class sessions for ACTIVE enrolled students", async () => {
    mockCourseFindUnique.mockResolvedValue({
      id: "course-1",
      academyId: "acad-1",
      slug: "2d-animation",
      title: "2D Animation",
      subtitle: "Learn 2D",
      durationLabel: "8 Weeks",
      scheduleSummary: "Mon/Wed/Fri",
      instructorName: "Pradeep Singh",
      academy: { id: "acad-1", slug: "veyomint", name: "Veyomint Academy", tagline: null, logoUrl: null },
      modules: [],
    });
    mockRequireEnrolledStudent.mockResolvedValue({
      sessionId: "sess-1",
      user: { id: "stu-1", name: "Ananya", email: "ananya@example.com", role: "STUDENT" },
    });
    mockEnrollmentFindUnique.mockResolvedValue({
      batch: {
        id: "batch-1",
        name: "Founding Cohort",
        code: "2d-cohort-1",
        startsAt: null,
        scheduleSummary: "Mon/Wed/Fri 7 PM",
        instructorName: "Sandeep Singh",
        whatsappInviteUrl: "https://chat.whatsapp.com/batch-secret",
        telegramInviteUrl: null,
      },
    });
    mockCommunityFindUnique.mockResolvedValue({
      whatsappInviteUrl: "https://chat.whatsapp.com/course-fallback",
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
    expect(workspace.academy.name).toBe("Veyomint Academy");
    expect(workspace.batch?.name).toBe("Founding Cohort");
    expect(workspace.community.whatsappInviteUrl).toContain("batch-secret");
    expect(workspace.community.telegramInviteUrl).toContain("t.me");
    expect(workspace.classSessions).toHaveLength(1);
    expect(workspace.classSessions[0]?.meetingUrl).toContain("meet.google.com");
  });
});
