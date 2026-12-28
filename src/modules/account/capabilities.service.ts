import {
  CapabilityStatus,
  CustomerRole,
  PlatformCapability,
  RoleApplicationStatus,
  type Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { ConflictError, ValidationError } from "@/lib/http";
import { recordAdminAudit } from "@/modules/admin/admin.service";
import {
  customerRoleToSignupCapabilities,
  deriveCustomerRoleFromActiveCapabilities,
} from "@/modules/account/capabilities.schema";
import { listUserCapabilities, upsertUserCapability } from "@/modules/account/capabilities.repo";
import { tryDispatchOutboxJobNow } from "@/modules/cms/outbox.service";

const APPLY_CAPABILITIES = new Set<PlatformCapability>([
  PlatformCapability.SELLER,
  PlatformCapability.SCRIPT_WRITER,
  PlatformCapability.VOICE_ARTIST,
]);

export async function ensureSignupCapabilities(
  tx: Prisma.TransactionClient,
  userId: string,
  customerRole: CustomerRole,
  optionalApplies: PlatformCapability[] = [],
) {
  const now = new Date();
  const { active } = customerRoleToSignupCapabilities(customerRole);
  for (const cap of active) {
    await upsertUserCapability(tx, {
      userId,
      capability: cap,
      status: CapabilityStatus.ACTIVE,
      activatedAt: now,
    });
  }
  for (const cap of optionalApplies) {
    if (!APPLY_CAPABILITIES.has(cap)) {
      throw new ValidationError("Invalid optional role at signup.");
    }
    await upsertUserCapability(tx, {
      userId,
      capability: cap,
      status: CapabilityStatus.PENDING,
    });
    const existingPending = await tx.roleApplication.findFirst({
      where: {
        userId,
        capability: cap,
        status: RoleApplicationStatus.SUBMITTED,
      },
    });
    if (!existingPending) {
      await tx.roleApplication.create({
        data: {
          userId,
          capability: cap,
          status: RoleApplicationStatus.SUBMITTED,
          payload: { source: "signup" },
        },
      });
    }
  }
}

export async function syncPrimaryInterestFromCapabilities(
  tx: Prisma.TransactionClient,
  userId: string,
  customerRole: CustomerRole,
) {
  const now = new Date();
  const { active } = customerRoleToSignupCapabilities(customerRole);
  const wantStudent = active.includes(PlatformCapability.STUDENT);

  await upsertUserCapability(tx, {
    userId,
    capability: PlatformCapability.BUYER,
    status: CapabilityStatus.ACTIVE,
    activatedAt: now,
  });

  if (wantStudent) {
    await upsertUserCapability(tx, {
      userId,
      capability: PlatformCapability.STUDENT,
      status: CapabilityStatus.ACTIVE,
      activatedAt: now,
    });
  } else {
    const studentCap = await tx.userCapability.findUnique({
      where: {
        userId_capability: { userId, capability: PlatformCapability.STUDENT },
      },
    });
    if (studentCap) {
      await upsertUserCapability(tx, {
        userId,
        capability: PlatformCapability.STUDENT,
        status: CapabilityStatus.REVOKED,
      });
    }
  }

  await tx.user.update({
    where: { id: userId },
    data: { customerRole },
  });
}

export async function getCapabilitiesForSession(userId: string) {
  return listUserCapabilities(userId);
}

export async function applyForCapability(
  userId: string,
  capability: PlatformCapability,
  payload: Record<string, unknown> = {},
) {
  if (!APPLY_CAPABILITIES.has(capability)) {
    throw new ValidationError("This capability cannot be applied for here.");
  }

  const open = await prisma.roleApplication.findFirst({
    where: {
      userId,
      capability,
      status: RoleApplicationStatus.SUBMITTED,
    },
  });
  if (open) {
    throw new ConflictError("You already have a pending application for this role.");
  }

  const existing = await prisma.userCapability.findUnique({
    where: { userId_capability: { userId, capability } },
  });
  if (existing?.status === CapabilityStatus.ACTIVE) {
    throw new ConflictError("You already have this role active.");
  }

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true },
    });
    if (!user) {
      throw new ValidationError("User not found.");
    }

    await upsertUserCapability(tx, {
      userId,
      capability,
      status: CapabilityStatus.PENDING,
    });
    const application = await tx.roleApplication.create({
      data: {
        userId,
        capability,
        status: RoleApplicationStatus.SUBMITTED,
        payload: payload as Prisma.InputJsonValue,
      },
      select: { id: true, capability: true, status: true },
    });

    const outboxJob = await tx.outboxJob.create({
      data: {
        jobType: "SEND_ROLE_APPLICATION_ALERT",
        payload: {
          applicationId: application.id,
          capability: application.capability,
          applicantName: user.name,
          applicantEmail: user.email,
          payload: payload as Prisma.InputJsonValue,
        },
      },
      select: { id: true },
    });

    return { application, outboxJobId: outboxJob.id };
  });

  await tryDispatchOutboxJobNow(result.outboxJobId);
  return result.application;
}

export async function setCapabilityDecisionByAdmin(
  actorId: string,
  targetUserId: string,
  capability: PlatformCapability,
  decision: "APPROVE" | "REJECT" | "REVOKE",
  rejectionReason?: string,
) {
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    let capStatus: CapabilityStatus;
    let appStatus: RoleApplicationStatus | null = null;

    if (decision === "APPROVE") {
      capStatus = CapabilityStatus.ACTIVE;
      appStatus = RoleApplicationStatus.APPROVED;
    } else if (decision === "REJECT") {
      capStatus = CapabilityStatus.REJECTED;
      appStatus = RoleApplicationStatus.REJECTED;
    } else {
      capStatus = CapabilityStatus.REVOKED;
    }

    await upsertUserCapability(tx, {
      userId: targetUserId,
      capability,
      status: capStatus,
      rejectionReason: decision === "REJECT" ? rejectionReason ?? "Rejected" : null,
    });

    if (appStatus) {
      await tx.roleApplication.updateMany({
        where: {
          userId: targetUserId,
          capability,
          status: RoleApplicationStatus.SUBMITTED,
        },
        data: {
          status: appStatus,
          reviewedAt: now,
          reviewedByUserId: actorId,
          rejectionReason: decision === "REJECT" ? rejectionReason ?? null : null,
        },
      });
    }

    await recordAdminAudit(tx, {
      actorId,
      action: `CAPABILITY_${decision}`,
      targetType: "user_capability",
      targetId: targetUserId,
      metadata: { capability, rejectionReason: rejectionReason ?? null },
    });

    return listUserCapabilities(targetUserId);
  });
}

export async function ensureClientCapability(userId: string) {
  await prisma.$transaction(async (tx) => {
    await upsertUserCapability(tx, {
      userId,
      capability: PlatformCapability.CLIENT,
      status: CapabilityStatus.ACTIVE,
    });
  });
}