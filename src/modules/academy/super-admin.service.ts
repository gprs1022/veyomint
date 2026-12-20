import {
  AcademyStatus,
  EnrollmentStatus,
  OrderStatus,
  Prisma,
  UserRole,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/crypto";
import { ConflictError, NotFoundError } from "@/lib/http";
import { invalidateCacheTags, recordAdminAudit } from "@/modules/admin/admin.service";
import type { z } from "zod";
import type {
  createAcademyAdminSchema,
  createAcademySchema,
  createAnnouncementSchema,
  updateAcademyAdminSchema,
  updateAcademySchema,
} from "@/modules/academy/academy.schema";

export async function getSuperAdminOverviewData() {
  const [
    academies,
    academyAdmins,
    totalStudents,
    totalCourses,
    activeEnrollments,
    paidRevenueAgg,
    announcements,
    auditLogs,
  ] = await Promise.all([
    prisma.academy.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        logoUrl: true,
        status: true,
        planTier: true,
        subscriptionStatus: true,
        createdAt: true,
        _count: {
          select: {
            users: true,
            courses: true,
            batches: true,
            enrollments: true,
          },
        },
      },
    }),
    prisma.user.findMany({
      where: { role: UserRole.ACADEMY_ADMIN },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        academyId: true,
        staffAcademyId: true,
        createdAt: true,
        staffAcademy: { select: { id: true, name: true, slug: true, status: true } },
      },
    }),
    prisma.user.count({
      where: {
        role: UserRole.USER,
        enrollments: { some: { status: EnrollmentStatus.ACTIVE } },
      },
    }),
    prisma.course.count(),
    prisma.enrollment.count({ where: { status: EnrollmentStatus.ACTIVE } }),
    prisma.order.aggregate({
      where: { status: OrderStatus.PAID },
      _sum: { totalAmountMinor: true },
    }),
    prisma.announcement.findMany({
      orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
      take: 25,
      select: {
        id: true,
        title: true,
        body: true,
        targetRole: true,
        isPinned: true,
        publishedAt: true,
        academy: { select: { id: true, name: true } },
      },
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        action: true,
        targetType: true,
        targetId: true,
        createdAt: true,
        actor: { select: { email: true, role: true } },
        academy: { select: { name: true } },
      },
    }),
  ]);

  return {
    metrics: {
      totalAcademies: academies.length,
      activeAcademies: academies.filter((a) => a.status === AcademyStatus.ACTIVE).length,
      totalStudents,
      totalCourses,
      activeEnrollments,
      totalRevenueMinor: paidRevenueAgg._sum.totalAmountMinor ?? 0,
    },
    academies,
    academyAdmins,
    announcements,
    auditLogs,
  };
}

export async function createAcademyBySuperAdmin(
  actorId: string,
  input: z.infer<typeof createAcademySchema>,
) {
  try {
    const created = await prisma.$transaction(async (tx) => {
      const academy = await tx.academy.create({
        data: {
          slug: input.slug,
          name: input.name,
          tagline: input.tagline || null,
          logoUrl: input.logoUrl || null,
          status: input.status,
          planTier: input.planTier,
          subscriptionStatus: input.subscriptionStatus,
        },
      });
      await recordAdminAudit(tx, {
        actorId,
        action: "ACADEMY_CREATED",
        targetType: "academy",
        targetId: academy.id,
        metadata: { slug: academy.slug, status: academy.status },
      });
      return academy;
    });

    invalidateCacheTags(["academy:courses", "cms:home"]);
    return created;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ConflictError("An academy with this slug already exists.");
    }
    throw err;
  }
}

export async function updateAcademyBySuperAdmin(
  actorId: string,
  academyId: string,
  input: z.infer<typeof updateAcademySchema>,
) {
  const existing = await prisma.academy.findUnique({
    where: { id: academyId },
    select: { id: true },
  });
  if (!existing) throw new NotFoundError("Academy not found.");

  const updated = await prisma.$transaction(async (tx) => {
    const academy = await tx.academy.update({
      where: { id: academyId },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.tagline !== undefined ? { tagline: input.tagline || null } : {}),
        ...(input.logoUrl !== undefined ? { logoUrl: input.logoUrl || null } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.planTier !== undefined ? { planTier: input.planTier } : {}),
        ...(input.subscriptionStatus !== undefined
          ? { subscriptionStatus: input.subscriptionStatus }
          : {}),
      },
    });
    await recordAdminAudit(tx, {
      actorId,
      action: "ACADEMY_UPDATED",
      targetType: "academy",
      targetId: academy.id,
      metadata: input as Prisma.InputJsonValue,
    });
    return academy;
  });

  invalidateCacheTags(["academy:courses", "cms:home"]);
  return updated;
}

export async function createAcademyAdminAccount(
  actorId: string,
  input: z.infer<typeof createAcademyAdminSchema>,
) {
  const academy = await prisma.academy.findUnique({
    where: { id: input.academyId },
    select: { id: true, name: true },
  });
  if (!academy) throw new NotFoundError("Assigned academy not found.");

  const passwordHash = await hashPassword(input.password);
  try {
    return await prisma.$transaction(async (tx) => {
      const adminUser = await tx.user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash,
          emailVerifiedAt: new Date(),
          role: UserRole.ACADEMY_ADMIN,
          staffAcademyId: academy.id,
          academyId: null,
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          staffAcademyId: true,
          isActive: true,
        },
      });
      await recordAdminAudit(tx, {
        actorId,
        action: "ACADEMY_ADMIN_CREATED",
        targetType: "user",
        targetId: adminUser.id,
        metadata: { academyId: academy.id, email: adminUser.email },
      });
      return adminUser;
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ConflictError("A user account with this email already exists.");
    }
    throw err;
  }
}

export async function updateAcademyAdminAccount(
  actorId: string,
  userId: string,
  input: z.infer<typeof updateAcademyAdminSchema>,
) {
  const existing = await prisma.user.findFirst({
    where: { id: userId, role: UserRole.ACADEMY_ADMIN },
    select: { id: true },
  });
  if (!existing) throw new NotFoundError("Academy Admin account not found.");

  return prisma.$transaction(async (tx) => {
    const updated = await tx.user.update({
      where: { id: userId },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.academyId !== undefined
          ? { staffAcademyId: input.academyId, academyId: null }
          : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        staffAcademyId: true,
        isActive: true,
      },
    });
    if (input.isActive === false) {
      await tx.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    await recordAdminAudit(tx, {
      actorId,
      action: "ACADEMY_ADMIN_UPDATED",
      targetType: "user",
      targetId: userId,
      metadata: input as Prisma.InputJsonValue,
    });
    return updated;
  });
}

export async function createPlatformAnnouncement(
  actorId: string,
  input: z.infer<typeof createAnnouncementSchema>,
) {
  return prisma.$transaction(async (tx) => {
    const created = await tx.announcement.create({
      data: {
        academyId: input.academyId ?? null,
        createdById: actorId,
        title: input.title,
        body: input.body,
        targetRole: input.targetRole ?? null,
        isPinned: input.isPinned,
      },
    });
    await recordAdminAudit(tx, {
      actorId,
      action: "ANNOUNCEMENT_PUBLISHED",
      targetType: "announcement",
      targetId: created.id,
      metadata: { academyId: created.academyId, isPinned: created.isPinned },
    });
    return created;
  });
}
