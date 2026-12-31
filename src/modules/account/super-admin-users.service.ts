import { Prisma, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/lib/http";
import { recordAdminAudit } from "@/modules/admin/admin.service";
import type { z } from "zod";
import type {
  patchUserStatusSchema,
  revokeUserSessionsSchema,
  superAdminUsersListQuerySchema,
} from "@/modules/account/super-admin-users.schema";

const userListSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  customerRole: true,
  staffAcademyId: true,
  isActive: true,
  emailVerifiedAt: true,
  createdAt: true,
  updatedAt: true,
  staffAcademy: { select: { id: true, name: true, slug: true } },
} satisfies Prisma.UserSelect;

export async function listUsersForSuperAdmin(
  input: z.infer<typeof superAdminUsersListQuerySchema>,
) {
  const where: Prisma.UserWhereInput = {};

  if (input.staffRole) {
    where.role = input.staffRole;
  }
  if (input.customerRole) {
    where.customerRole = input.customerRole;
  }
  if (input.isActive !== undefined) {
    where.isActive = input.isActive;
  }
  if (input.emailVerified === "verified") {
    where.emailVerifiedAt = { not: null };
  } else if (input.emailVerified === "unverified") {
    where.emailVerifiedAt = null;
  }

  const q = input.q?.trim();
  if (q) {
    where.OR = [
      { email: { contains: q, mode: "insensitive" } },
      { name: { contains: q, mode: "insensitive" } },
    ];
  }

  const skip = (input.page - 1) * input.limit;

  const [total, items] = await prisma.$transaction([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take: input.limit,
      select: userListSelect,
    }),
  ]);

  return {
    items,
    total,
    page: input.page,
    limit: input.limit,
    totalPages: Math.max(1, Math.ceil(total / input.limit)),
  };
}

/** Legacy email-only search (min 3 chars) for Super Admin portal tab. */
export async function searchUsersByEmailLegacy(emailQuery: string) {
  const q = emailQuery.trim();
  return prisma.user.findMany({
    where: { email: { contains: q, mode: "insensitive" } },
    orderBy: { email: "asc" },
    take: 50,
    select: {
      ...userListSelect,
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

export async function setUserActiveStatusBySuperAdmin(
  actorId: string,
  targetUserId: string,
  input: z.infer<typeof patchUserStatusSchema>,
) {
  const expectedMs = new Date(input.expectedUpdatedAt).getTime();
  if (Number.isNaN(expectedMs)) {
    throw new ConflictError("Invalid expectedUpdatedAt.");
  }

  return prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({
      where: { id: targetUserId },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    });
    if (!target) {
      throw new NotFoundError("User not found.");
    }
    if (target.updatedAt.getTime() !== expectedMs) {
      throw new ConflictError("User record changed. Reload and try again.");
    }

    if (actorId === targetUserId) {
      throw new ForbiddenError("You cannot change your own active status.");
    }

    if (!input.isActive && target.role === UserRole.SUPER_ADMIN && target.isActive) {
      const otherActiveSuperAdmins = await tx.user.count({
        where: {
          role: UserRole.SUPER_ADMIN,
          isActive: true,
          id: { not: target.id },
        },
      });
      if (otherActiveSuperAdmins < 1) {
        throw new ForbiddenError("At least one active Super Admin must remain.");
      }
    }

    const updated = await tx.user.update({
      where: { id: targetUserId },
      data: {
        isActive: input.isActive,
        ...(!input.isActive ? { tokenVersion: { increment: 1 } } : {}),
      },
      select: userListSelect,
    });

    if (!input.isActive) {
      await tx.session.updateMany({
        where: { userId: targetUserId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    await recordAdminAudit(tx, {
      actorId,
      action: "USER_STATUS_CHANGED",
      targetType: "user",
      targetId: targetUserId,
      metadata: {
        reason: input.reason,
        previousIsActive: target.isActive,
        newIsActive: input.isActive,
      } satisfies Prisma.InputJsonValue,
    });

    return updated;
  });
}

export async function revokeAllSessionsBySuperAdmin(
  actorId: string,
  targetUserId: string,
  input: z.infer<typeof revokeUserSessionsSchema>,
) {
  return prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, email: true, isActive: true },
    });
    if (!target) {
      throw new NotFoundError("User not found.");
    }

    await tx.session.updateMany({
      where: { userId: targetUserId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await tx.user.update({
      where: { id: targetUserId },
      data: { tokenVersion: { increment: 1 } },
    });

    await recordAdminAudit(tx, {
      actorId,
      action: "USER_SESSIONS_REVOKED",
      targetType: "user",
      targetId: targetUserId,
      metadata: { reason: input.reason } satisfies Prisma.InputJsonValue,
    });

    return { revoked: true };
  });
}

export async function getUserAuditHistoryForSuperAdmin(userId: string, limit = 20) {
  return prisma.adminAuditLog.findMany({
    where: { targetType: "user", targetId: userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: Math.min(limit, 50),
    select: {
      id: true,
      action: true,
      metadata: true,
      createdAt: true,
      actor: { select: { email: true, name: true } },
    },
  });
}