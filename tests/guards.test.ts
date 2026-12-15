import { beforeEach, describe, expect, it, vi } from "vitest";
import { EnrollmentStatus, UserRole } from "@prisma/client";

const mockGetCurrentSession = vi.fn();
const mockFindEnrollment = vi.fn();

vi.mock("@/lib/auth/session", () => ({
  getCurrentSession: () => mockGetCurrentSession(),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    enrollment: {
      findUnique: (...args: unknown[]) => mockFindEnrollment(...args),
    },
  },
}));

import {
  requireAdmin,
  requireEnrolledStudent,
  requireUser,
} from "@/lib/auth/guards";
import { ForbiddenError, UnauthorizedError } from "@/lib/http";

describe("RBAC & enrollment guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unauthenticated requests with 401 UnauthorizedError", async () => {
    mockGetCurrentSession.mockResolvedValue(null);
    await expect(requireUser()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(requireAdmin()).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("rejects STUDENT role on requireAdmin with 403 ForbiddenError", async () => {
    mockGetCurrentSession.mockResolvedValue({
      sessionId: "sess-1",
      user: {
        id: "user-1",
        name: "Student",
        email: "student@example.com",
        role: UserRole.STUDENT,
        isActive: true,
        emailVerifiedAt: null,
      },
    });

    await expect(requireAdmin()).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("allows ADMIN on requireAdmin and requireEnrolledStudent", async () => {
    mockGetCurrentSession.mockResolvedValue({
      sessionId: "sess-admin",
      user: {
        id: "admin-1",
        name: "Admin",
        email: "admin@veyomint.com",
        role: UserRole.ADMIN,
        isActive: true,
        emailVerifiedAt: new Date(),
      },
    });

    const admin = await requireAdmin();
    expect(admin.user.role).toBe(UserRole.ADMIN);

    const workspace = await requireEnrolledStudent("course-1");
    expect(workspace.user.id).toBe("admin-1");
    expect(mockFindEnrollment).not.toHaveBeenCalled();
  });

  it("blocks unenrolled or REVOKED students from course workspaces and allows ACTIVE", async () => {
    mockGetCurrentSession.mockResolvedValue({
      sessionId: "sess-2",
      user: {
        id: "user-2",
        name: "Student",
        email: "student2@example.com",
        role: UserRole.STUDENT,
        isActive: true,
        emailVerifiedAt: null,
      },
    });

    mockFindEnrollment.mockResolvedValueOnce(null);
    await expect(requireEnrolledStudent("course-1")).rejects.toBeInstanceOf(ForbiddenError);

    mockFindEnrollment.mockResolvedValueOnce({ status: EnrollmentStatus.REVOKED });
    await expect(requireEnrolledStudent("course-1")).rejects.toBeInstanceOf(ForbiddenError);

    mockFindEnrollment.mockResolvedValueOnce({ status: EnrollmentStatus.ACTIVE });
    const result = await requireEnrolledStudent("course-1");
    expect(result.user.id).toBe("user-2");
  });
});
