import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  manualEnrollmentSchema,
  paginationQuerySchema,
  updateCommunityLinksSchema,
} from "@/modules/admin/admin.schema";
import { ForbiddenError } from "@/lib/http";

const mockRevalidateTag = vi.fn();
const mockRevalidatePath = vi.fn();
const mockRequireAdmin = vi.fn();

const mockTx = {
  courseCommunityLink: { upsert: vi.fn() },
  enrollment: { upsert: vi.fn(), update: vi.fn() },
  adminAuditLog: { create: vi.fn() },
};

vi.mock("next/cache", () => ({
  revalidateTag: (tag: string) => mockRevalidateTag(tag),
  revalidatePath: (path: string) => mockRevalidatePath(path),
}));

vi.mock("@/lib/auth/guards", () => ({
  requireAdmin: () => mockRequireAdmin(),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    $transaction: (fn: (tx: typeof mockTx) => unknown) => fn(mockTx),
    course: { findUnique: vi.fn() },
    user: { findUnique: vi.fn() },
    enrollment: { findMany: vi.fn() },
    order: { findMany: vi.fn() },
  },
}));

import { prisma } from "@/lib/db";
import {
  setManualEnrollment,
  updateCourseCommunityLinks,
} from "@/modules/admin/admin.service";
import { POST as postManualEnrollment } from "@/app/api/admin/academy/enrollments/route";

describe("Admin RBAC, validation, audit logs & cache invalidation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("enforces bounded pagination <= 100 and validates community/enrollment schemas", () => {
    expect(paginationQuerySchema.safeParse({ limit: 101 }).success).toBe(false);
    expect(paginationQuerySchema.parse({ limit: 25 }).limit).toBe(25);

    expect(
      updateCommunityLinksSchema.safeParse({
        whatsappInviteUrl: "javascript:alert(1)",
        rotate: false,
      }).success,
    ).toBe(false);

    expect(
      manualEnrollmentSchema.safeParse({
        userEmail: "student@example.com",
        courseId: "00000000-0000-0000-0000-000000000001",
        action: "REVOKE",
        reason: "no", // too short
      }).success,
    ).toBe(false);
  });

  it("records audit log and invalidates academy:courses when rotating community links", async () => {
    vi.mocked(prisma.course.findUnique).mockResolvedValueOnce({
      id: "course-1",
      slug: "2d-animation",
    } as never);
    mockTx.courseCommunityLink.upsert.mockResolvedValueOnce({ id: "link-1" });

    await updateCourseCommunityLinks({
      actorId: "admin-1",
      courseId: "course-1",
      whatsappInviteUrl: "https://chat.whatsapp.com/new-invite",
      telegramInviteUrl: "https://t.me/+new-invite",
      rotate: true,
    });

    expect(mockTx.adminAuditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        actorId: "admin-1",
        action: "COMMUNITY_LINKS_ROTATED",
        targetType: "course",
        targetId: "course-1",
      }),
    });
    expect(mockRevalidateTag).toHaveBeenCalledWith("academy:courses");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/academy/dashboard/2d-animation");
  });

  it("logs ENROLLMENT_REVOKED when admin revokes access", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({
      id: "user-1",
      email: "student@example.com",
    } as never);
    vi.mocked(prisma.course.findUnique).mockResolvedValueOnce({
      id: "course-1",
      slug: "2d-animation",
    } as never);
    mockTx.enrollment.update.mockResolvedValueOnce({ id: "enr-1" });

    await setManualEnrollment({
      actorId: "admin-1",
      userEmail: "student@example.com",
      courseId: "course-1",
      action: "REVOKE",
      reason: "Chargeback received",
    });

    expect(mockTx.adminAuditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: "ENROLLMENT_REVOKED",
        targetId: "enr-1",
      }),
    });
    expect(mockRevalidateTag).toHaveBeenCalledWith("academy:courses");
  });

  it("returns 403 Forbidden on /api/admin/academy/enrollments for non-admin users", async () => {
    mockRequireAdmin.mockRejectedValueOnce(new ForbiddenError("Admin required"));
    const req = new NextRequest("http://localhost:3000/api/admin/academy/enrollments", {
      method: "POST",
      body: JSON.stringify({}),
    });

    const res = await postManualEnrollment(req);
    expect(res.status).toBe(403);
    expect(res.headers.get("Cache-Control")).toBe("no-store, private");
  });
});
