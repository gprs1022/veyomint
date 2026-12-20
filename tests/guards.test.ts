import { beforeEach, describe, expect, it, vi } from "vitest";
import { AcademyStatus, EnrollmentStatus, UserRole } from "@prisma/client";

const mockGetCurrentSession = vi.fn();
const mockFindEnrollment = vi.fn();
const mockFindFirstCourse = vi.fn();

vi.mock("@/lib/auth/session", () => ({
  getCurrentSession: () => mockGetCurrentSession(),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    enrollment: {
      findUnique: (...args: unknown[]) => mockFindEnrollment(...args),
    },
    course: {
      findFirst: (...args: unknown[]) => mockFindFirstCourse(...args),
    },
    academy: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
    },
  },
}));

import {
  getRoleHomePath,
  requireAcademyAdmin,
  requireAdmin,
  requireEnrolledStudent,
  requireSuperAdmin,
  requireUser,
} from "@/lib/auth/guards";
import { ForbiddenError, UnauthorizedError } from "@/lib/http";

describe("3-role RBAC, multi-tenant isolation & enrollment guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps the 3 canonical roles to their dedicated home dashboards", () => {
    expect(getRoleHomePath(UserRole.SUPER_ADMIN)).toBe("/super-admin");
    expect(getRoleHomePath(UserRole.ACADEMY_ADMIN)).toBe("/academy-admin");
    expect(getRoleHomePath(UserRole.USER)).toBe("/account");
  });

  it("rejects unauthenticated requests with 401 UnauthorizedError", async () => {
    mockGetCurrentSession.mockResolvedValue(null);
    await expect(requireUser()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(requireAdmin()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(requireSuperAdmin()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(requireAcademyAdmin()).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("rejects USER and ACADEMY_ADMIN on requireSuperAdmin with 403 ForbiddenError", async () => {
    mockGetCurrentSession.mockResolvedValueOnce({
      sessionId: "sess-1",
      user: {
        id: "user-1",
        name: "Student",
        email: "student@example.com",
        role: UserRole.USER,
        customerRole: null,
        academyId: null,
        staffAcademyId: null,
        academy: null,
        staffAcademy: null,
        isActive: true,
        emailVerifiedAt: null,
      },
    });
    await expect(requireSuperAdmin()).rejects.toBeInstanceOf(ForbiddenError);

    mockGetCurrentSession.mockResolvedValueOnce({
      sessionId: "sess-acad",
      user: {
        id: "acad-admin-1",
        name: "Academy Admin",
        email: "acad@example.com",
        role: UserRole.ACADEMY_ADMIN,
        customerRole: null,
        academyId: null,
        staffAcademyId: "acad-1",
        academy: null,
        staffAcademy: { id: "acad-1", slug: "alpha", name: "Alpha", status: AcademyStatus.ACTIVE, logoUrl: null },
        isActive: true,
        emailVerifiedAt: new Date(),
      },
    });
    await expect(requireSuperAdmin()).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("enforces strict cross-tenant isolation and academy ACTIVE check for ACADEMY_ADMIN", async () => {
    mockGetCurrentSession.mockResolvedValue({
      sessionId: "sess-acad",
      user: {
        id: "acad-admin-1",
        name: "Academy Admin",
        email: "acad@example.com",
        role: UserRole.ACADEMY_ADMIN,
        customerRole: null,
        academyId: null,
        staffAcademyId: "acad-1",
        academy: null,
        staffAcademy: { id: "acad-1", slug: "alpha", name: "Alpha", status: AcademyStatus.ACTIVE, logoUrl: null },
        isActive: true,
        emailVerifiedAt: new Date(),
      },
    });

    const ownCtx = await requireAcademyAdmin();
    expect(ownCtx.academyId).toBe("acad-1");

    await expect(requireAcademyAdmin("acad-2")).rejects.toBeInstanceOf(ForbiddenError);

    mockGetCurrentSession.mockResolvedValueOnce({
      sessionId: "sess-acad-susp",
      user: {
        id: "acad-admin-2",
        name: "Suspended Academy Admin",
        email: "susp@example.com",
        role: UserRole.ACADEMY_ADMIN,
        customerRole: null,
        academyId: null,
        staffAcademyId: "acad-9",
        academy: null,
        staffAcademy: { id: "acad-9", slug: "susp", name: "Suspended", status: AcademyStatus.SUSPENDED, logoUrl: null },
        isActive: true,
        emailVerifiedAt: new Date(),
      },
    });
    await expect(requireAcademyAdmin()).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("allows SUPER_ADMIN on requireAdmin/requireSuperAdmin and requireEnrolledStudent", async () => {
    mockGetCurrentSession.mockResolvedValue({
      sessionId: "sess-admin",
      user: {
        id: "admin-1",
        name: "Super Admin",
        email: "admin@veyomint.com",
        role: UserRole.SUPER_ADMIN,
        customerRole: null,
        academyId: null,
        staffAcademyId: null,
        academy: null,
        staffAcademy: null,
        isActive: true,
        emailVerifiedAt: new Date(),
      },
    });

    const admin = await requireAdmin();
    expect(admin.user.role).toBe(UserRole.SUPER_ADMIN);

    const workspace = await requireEnrolledStudent("course-1");
    expect(workspace.user.id).toBe("admin-1");
    expect(mockFindEnrollment).not.toHaveBeenCalled();
  });

  it("blocks unenrolled, REVOKED, or suspended-academy students and allows ACTIVE", async () => {
    mockGetCurrentSession.mockResolvedValue({
      sessionId: "sess-2",
      user: {
        id: "user-2",
        name: "Student",
        email: "student2@example.com",
        role: UserRole.USER,
        customerRole: null,
        academyId: null,
        staffAcademyId: null,
        academy: null,
        staffAcademy: null,
        isActive: true,
        emailVerifiedAt: null,
      },
    });

    mockFindEnrollment.mockResolvedValueOnce(null);
    await expect(requireEnrolledStudent("course-1")).rejects.toBeInstanceOf(ForbiddenError);

    mockFindEnrollment.mockResolvedValueOnce({
      status: EnrollmentStatus.REVOKED,
      academy: { status: AcademyStatus.ACTIVE },
    });
    await expect(requireEnrolledStudent("course-1")).rejects.toBeInstanceOf(ForbiddenError);

    mockFindEnrollment.mockResolvedValueOnce({
      status: EnrollmentStatus.ACTIVE,
      academy: { status: AcademyStatus.SUSPENDED },
    });
    await expect(requireEnrolledStudent("course-1")).rejects.toBeInstanceOf(ForbiddenError);

    mockFindEnrollment.mockResolvedValueOnce({
      status: EnrollmentStatus.ACTIVE,
      academy: { status: AcademyStatus.ACTIVE },
    });
    const result = await requireEnrolledStudent("course-1");
    expect(result.user.id).toBe("user-2");
  });
});
