import { revalidatePath, revalidateTag } from "next/cache";
import {
  EnrollmentSource,
  EnrollmentStatus,
  InquiryStatus,
  OrderStatus,
  OutboxStatus,
  Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { NotFoundError } from "@/lib/http";

export async function recordAdminAudit(
  tx: Prisma.TransactionClient,
  params: {
    actorId: string;
    action: string;
    targetType: string;
    targetId: string;
    metadata?: Prisma.InputJsonValue;
  },
) {
  await tx.adminAuditLog.create({
    data: {
      actorId: params.actorId,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      metadata: params.metadata ?? {},
    },
  });
}

export function invalidateCacheTags(tags: string[], paths: string[] = []) {
  for (const tag of tags) {
    revalidateTag(tag);
  }
  for (const path of paths) {
    revalidatePath(path);
  }
}

const ACADEMY_CATALOG_TAGS = ["academy:courses", "cms:home"];

/** Bust `unstable_cache` course catalog and public academy routes after publish/DRAFT changes. */
export function invalidateAcademyCourseCatalog(courseSlug?: string) {
  const paths = ["/academy"];
  if (courseSlug) {
    paths.push(`/academy/courses/${courseSlug}`, `/academy/checkout/${courseSlug}`);
  }
  invalidateCacheTags(ACADEMY_CATALOG_TAGS, paths);
}

/** Revalidate store listing and product detail routes (store catalog is uncached in repo). */
export function invalidateStoreCatalog(assetSlug?: string) {
  const paths = ["/store", "/store/shop"];
  if (assetSlug) {
    paths.push(`/store/shop/${assetSlug}`);
  }
  invalidateCacheTags(["cms:home"], paths);
}

export async function getAdminOverviewData() {
  if (!process.env.DATABASE_URL) {
    return {
      totalRevenueMinor: 0,
      activeEnrollments: 0,
      newInquiries: 0,
      upcomingClasses: 0,
      deadOutboxJobs: 0,
      recentOrders: [],
      recentInquiries: [],
      recentAuditLogs: [],
    };
  }

  const now = new Date();
  const [
    paidAgg,
    activeEnrollments,
    newInquiries,
    upcomingClasses,
    deadOutboxJobs,
    recentOrders,
    recentInquiries,
    recentAuditLogs,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { status: OrderStatus.PAID },
      _sum: { totalAmountMinor: true },
    }),
    prisma.enrollment.count({ where: { status: EnrollmentStatus.ACTIVE } }),
    prisma.contactInquiry.count({ where: { status: InquiryStatus.NEW } }),
    prisma.classSession.count({
      where: { startsAt: { gte: now }, status: { in: ["SCHEDULED", "LIVE"] } },
    }),
    prisma.outboxJob.count({ where: { status: OutboxStatus.DEAD } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        receiptNumber: true,
        courseTitleSnapshot: true,
        totalAmountMinor: true,
        currency: true,
        status: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.contactInquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        name: true,
        email: true,
        inquiryType: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        action: true,
        targetType: true,
        targetId: true,
        createdAt: true,
        actor: { select: { email: true } },
      },
    }),
  ]);

  return {
    totalRevenueMinor: paidAgg._sum.totalAmountMinor ?? 0,
    activeEnrollments,
    newInquiries,
    upcomingClasses,
    deadOutboxJobs,
    recentOrders,
    recentInquiries,
    recentAuditLogs,
  };
}

export async function requeueDeadOutboxJobs(actorId: string): Promise<number> {
  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.outboxJob.updateMany({
      where: { status: OutboxStatus.DEAD },
      data: {
        status: OutboxStatus.PENDING,
        attempts: 0,
        nextRunAt: new Date(),
        lastError: null,
        processedAt: null,
      },
    });
    if (result.count > 0) {
      await recordAdminAudit(tx, {
        actorId,
        action: "OUTBOX_REQUEUE_DEAD",
        targetType: "outbox_jobs",
        targetId: "bulk",
        metadata: { count: result.count },
      });
    }
    return result.count;
  });
  return updated;
}

export async function updateCourseCommunityLinks(params: {
  actorId: string;
  courseId: string;
  whatsappInviteUrl?: string | null;
  telegramInviteUrl?: string | null;
  communityNotes?: string | null;
  rotate: boolean;
}) {
  const course = await prisma.course.findUnique({
    where: { id: params.courseId },
    select: { id: true, slug: true },
  });
  if (!course) throw new NotFoundError("Course not found.");

  const result = await prisma.$transaction(async (tx) => {
    const link = await tx.courseCommunityLink.upsert({
      where: { courseId: course.id },
      update: {
        whatsappInviteUrl: params.whatsappInviteUrl || null,
        telegramInviteUrl: params.telegramInviteUrl || null,
        communityNotes: params.communityNotes || null,
        ...(params.rotate
          ? { rotatedAt: new Date(), rotatedById: params.actorId }
          : {}),
      },
      create: {
        courseId: course.id,
        whatsappInviteUrl: params.whatsappInviteUrl || null,
        telegramInviteUrl: params.telegramInviteUrl || null,
        communityNotes: params.communityNotes || null,
        rotatedAt: params.rotate ? new Date() : null,
        rotatedById: params.rotate ? params.actorId : null,
      },
    });

    await recordAdminAudit(tx, {
      actorId: params.actorId,
      action: params.rotate ? "COMMUNITY_LINKS_ROTATED" : "COMMUNITY_LINKS_UPDATED",
      targetType: "course",
      targetId: course.id,
    });

    return link;
  });

  invalidateCacheTags(["academy:courses"], [`/academy/dashboard/${course.slug}`]);
  return result;
}

export async function setManualEnrollment(params: {
  actorId: string;
  userEmail: string;
  courseId: string;
  action: "GRANT" | "REVOKE";
  reason: string;
}) {
  const [user, course] = await Promise.all([
    prisma.user.findUnique({
      where: { email: params.userEmail },
      select: { id: true, email: true },
    }),
    prisma.course.findUnique({
      where: { id: params.courseId },
      select: {
        id: true,
        slug: true,
        academyId: true,
        batches: {
          orderBy: { createdAt: "asc" },
          take: 1,
          select: { id: true },
        },
      },
    }),
  ]);

  if (!user) throw new NotFoundError("Student account not found for that email.");
  if (!course) throw new NotFoundError("Course not found.");
  const defaultBatchId = course.batches?.[0]?.id ?? null;

  const enrollment = await prisma.$transaction(async (tx) => {
    const now = new Date();
    const record =
      params.action === "GRANT"
        ? await tx.enrollment.upsert({
            where: { userId_courseId: { userId: user.id, courseId: course.id } },
            update: {
              academyId: course.academyId,
              batchId: defaultBatchId,
              status: EnrollmentStatus.ACTIVE,
              source: EnrollmentSource.ADMIN_GRANT,
              grantedById: params.actorId,
              revokedAt: null,
              revokedReason: null,
            },
            create: {
              academyId: course.academyId,
              userId: user.id,
              courseId: course.id,
              batchId: defaultBatchId,
              source: EnrollmentSource.ADMIN_GRANT,
              grantedById: params.actorId,
              status: EnrollmentStatus.ACTIVE,
            },
          })
        : await tx.enrollment.update({
            where: { userId_courseId: { userId: user.id, courseId: course.id } },
            data: {
              status: EnrollmentStatus.REVOKED,
              revokedAt: now,
              revokedReason: params.reason,
            },
          });

    await recordAdminAudit(tx, {
      actorId: params.actorId,
      action: params.action === "GRANT" ? "ENROLLMENT_GRANTED" : "ENROLLMENT_REVOKED",
      targetType: "enrollment",
      targetId: record.id,
      metadata: { userEmail: user.email, courseId: course.id, reason: params.reason },
    });

    return record;
  });

  invalidateCacheTags(["academy:courses"], [`/academy/dashboard/${course.slug}`]);
  return enrollment;
}
