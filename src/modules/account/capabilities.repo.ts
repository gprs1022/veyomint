import type { PlatformCapability, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function listUserCapabilities(userId: string) {
  return prisma.userCapability.findMany({
    where: { userId },
    orderBy: { capability: "asc" },
    take: 20,
    select: {
      id: true,
      capability: true,
      status: true,
      activatedAt: true,
      rejectionReason: true,
    },
  });
}

export async function listUserRoleApplications(userId: string) {
  return prisma.roleApplication.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      id: true,
      capability: true,
      status: true,
      rejectionReason: true,
      createdAt: true,
    },
  });
}

export async function upsertUserCapability(
  tx: Prisma.TransactionClient,
  data: {
    userId: string;
    capability: PlatformCapability;
    status: "ACTIVE" | "PENDING" | "REJECTED" | "REVOKED";
    activatedAt?: Date | null;
    rejectionReason?: string | null;
  },
) {
  return tx.userCapability.upsert({
    where: {
      userId_capability: { userId: data.userId, capability: data.capability },
    },
    create: {
      userId: data.userId,
      capability: data.capability,
      status: data.status,
      activatedAt: data.status === "ACTIVE" ? (data.activatedAt ?? new Date()) : null,
      rejectionReason: data.rejectionReason ?? null,
    },
    update: {
      status: data.status,
      activatedAt: data.status === "ACTIVE" ? (data.activatedAt ?? new Date()) : null,
      rejectionReason: data.rejectionReason ?? null,
    },
  });
}