import { Prisma, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/lib/http";
import { recordAdminAudit } from "@/modules/admin/admin.service";
import type { z } from "zod";
import type { patchUserAccessSchema } from "@/modules/academy/academy.schema";

export async function searchUsersForSuperAdmin(emailQuery: string) {
  const q = emailQuery.trim().toLowerCase();
  if (q.length < 3) {
    throw new ValidationError("Enter at least 3 characters of the email to search.");
  }

  return prisma.user.findMany({
    where: { email: { contains: q } },
    orderBy: { email: "asc" },
    take: 50,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      customerRole: true,
      staffAcademyId: true,
      isActive: true,
      emailVerifiedAt: true,
      updatedAt: true,
      staffAcademy: { select: { id: true, name: true, slug: true } },
      capabilities: {
        select: { capability: true, status: true, rejectionReason: true },
        take: 10,
      },
      roleApplications: {
        where: { status: "SUBMITTED" },
        select: { id: true, capability: true, status: true, createdAt: true },
        take: 5,
      },
    },
  });
}

export async function patchUserAccessBySuperAdmin(
  actorId: string,
  targetUserId: string,
  input: z.infer<typeof patchUserAccessSchema>,
) {
  if (actorId === targetUserId) {
    throw new ForbiddenError("You cannot change your own staff access here.");
  }

  const expectedMs = new Date(input.expectedUpdatedAt).getTime();
  if (Number.isNaN(expectedMs)) {
    throw new ValidationError("Invalid expectedUpdatedAt.");
  }

  return prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({
      where: { id: targetUserId },
      select: {
        id: true,
        email: true,
        role: true,
        staffAcademyId: true,
        isActive: true,
        updatedAt: true,
      },
    });
    if (!target) {
      throw new NotFoundError("User not found.");
    }
    if (target.updatedAt.getTime() !== expectedMs) {
      throw new ConflictError("Access record changed. Reload and try again.");
    }

    if (target.role === UserRole.SUPER_ADMIN && input.role !== UserRole.SUPER_ADMIN) {
      const otherSuperAdmins = await tx.user.count({
        where: {
          role: UserRole.SUPER_ADMIN,
          isActive: true,
          id: { not: target.id },
        },
      });
      if (otherSuperAdmins < 1) {
        throw new ForbiddenError("At least one active Super Admin must remain.");
      }
    }

    if (input.role === UserRole.SUPER_ADMIN) {
      const activeTarget = target.isActive;
      if (!activeTarget) {
        throw new ValidationError("User must be active before granting Super Admin.");
      }
    }

    const staffAcademyId =
      input.role === UserRole.ACADEMY_ADMIN ? (input.staffAcademyId ?? null) : null;

    const updated = await tx.user.update({
      where: { id: targetUserId },
      data: {
        role: input.role,
        staffAcademyId,
        tokenVersion: { increment: 1 },
      },
      select: {
        id: true,
        email: true,
        role: true,
        staffAcademyId: true,
        updatedAt: true,
        staffAcademy: { select: { id: true, name: true, slug: true } },
      },
    });

    await tx.session.updateMany({
      where: { userId: targetUserId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await recordAdminAudit(tx, {
      actorId,
      action: "USER_ACCESS_CHANGED",
      targetType: "user",
      targetId: targetUserId,
      metadata: {
        reason: input.reason,
        previousRole: target.role,
        newRole: input.role,
        previousStaffAcademyId: target.staffAcademyId,
        newStaffAcademyId: staffAcademyId,
      } satisfies Prisma.InputJsonValue,
    });

    return updated;
  });
}