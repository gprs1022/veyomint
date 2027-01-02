import { randomUUID } from "node:crypto";
import {
  AssignmentSubmissionStatus,
  EnrollmentSource,
  EnrollmentStatus,
  InvoiceStatus,
  OrderStatus,
  Prisma,
  UserRole,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/crypto";
import { ConflictError, ForbiddenError, NotFoundError } from "@/lib/http";
import {
  invalidateAcademyCourseCatalog,
  invalidateCacheTags,
  recordAdminAudit,
} from "@/modules/admin/admin.service";
import type { z } from "zod";
import type {
  assignStudentBatchSchema,
  createAcademyCourseSchema,
  createAcademySessionSchema,
  createAssessmentSchema,
  createAssignmentSchema,
  createFeeInvoiceSchema,
  gradeAssignmentSchema,
  issueCertificateSchema,
  markAttendanceSchema,
  registerAcademyStudentSchema,
  replySupportTicketSchema,
  updateAcademyStudentSchema,
  updateFeeInvoiceSchema,
  updateMyAcademyProfileSchema,
  upsertBatchSchema,
  updateBatchSchema,
  upsertTeacherProfileSchema,
  createStudyMaterialSchema,
} from "@/modules/academy/academy.schema";

async function assertCourseInAcademy(academyId: string, courseId: string) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, academyId },
    select: { id: true, slug: true, title: true, academyId: true },
  });
  if (!course) {
    throw new ForbiddenError("Course does not belong to your assigned academy.");
  }
  return course;
}

async function assertBatchInAcademy(academyId: string, batchId: string, courseId?: string) {
  const batch = await prisma.batch.findFirst({
    where: {
      id: batchId,
      academyId,
      ...(courseId ? { courseId } : {}),
    },
    select: { id: true },
  });
  if (!batch) {
    throw new ForbiddenError("Batch does not belong to your assigned academy or selected course.");
  }
  return batch;
}

async function assertTeacherInAcademy(academyId: string, teacherId: string) {
  const teacher = await prisma.teacherProfile.findFirst({
    where: { id: teacherId, academyId },
    select: { id: true },
  });
  if (!teacher) {
    throw new ForbiddenError("Instructor does not belong to your assigned academy.");
  }
  return teacher;
}

async function assertUserInAcademy(academyId: string, userId: string) {
  const enrollment = await prisma.enrollment.findFirst({
    where: { userId, academyId, status: EnrollmentStatus.ACTIVE },
    select: { user: { select: { id: true, name: true, email: true } } },
  });
  if (!enrollment?.user) {
    throw new ForbiddenError("Student does not belong to your assigned academy.");
  }
  return enrollment.user;
}

export async function getAcademyAdminWorkspaceData(academyId: string) {
  const [
    academy,
    students,
    courses,
    batches,
    teachers,
    enrollments,
    sessions,
    materials,
    assignments,
    assessments,
    invoices,
    announcements,
    tickets,
    certificates,
    paidRevenueAgg,
  ] = await Promise.all([
    prisma.academy.findUnique({
      where: { id: academyId },
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        logoUrl: true,
        status: true,
        planTier: true,
        subscriptionStatus: true,
      },
    }),
    prisma.user.findMany({
      where: {
        enrollments: {
          some: { academyId, status: EnrollmentStatus.ACTIVE },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        emailVerifiedAt: true,
        createdAt: true,
        _count: { select: { enrollments: true } },
      },
    }),
    prisma.course.findMany({
      where: { academyId },
      orderBy: { sortOrder: "asc" },
      take: 50,
      select: {
        id: true,
        slug: true,
        title: true,
        priceMinor: true,
        currency: true,
        scheduleSummary: true,
        instructorName: true,
        status: true,
        isEnrollmentOpen: true,
      },
    }),
    prisma.batch.findMany({
      where: { academyId },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        courseId: true,
        teacherId: true,
        name: true,
        code: true,
        scheduleSummary: true,
        startsAt: true,
        endsAt: true,
        maxSeats: true,
        whatsappInviteUrl: true,
        telegramInviteUrl: true,
        instructorName: true,
        isEnrollmentOpen: true,
        status: true,
        course: { select: { title: true, slug: true } },
        teacher: { select: { id: true, name: true } },
        _count: { select: { enrollments: true } },
      },
    }),
    prisma.teacherProfile.findMany({
      where: { academyId },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        name: true,
        email: true,
        specialization: true,
        bio: true,
        isActive: true,
      },
    }),
    prisma.enrollment.findMany({
      where: { academyId },
      orderBy: { enrolledAt: "desc" },
      take: 100,
      select: {
        id: true,
        status: true,
        source: true,
        enrolledAt: true,
        user: { select: { id: true, name: true, email: true } },
        course: { select: { id: true, title: true } },
        batch: { select: { id: true, name: true, code: true } },
      },
    }),
    prisma.classSession.findMany({
      where: { academyId },
      orderBy: { startsAt: "desc" },
      take: 60,
      select: {
        id: true,
        title: true,
        startsAt: true,
        durationMinutes: true,
        platform: true,
        meetingUrl: true,
        recordingUrl: true,
        status: true,
        course: { select: { id: true, title: true } },
        batch: { select: { id: true, name: true } },
      },
    }),
    prisma.studyMaterial.findMany({
      where: { academyId },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        title: true,
        kind: true,
        resourceUrl: true,
        course: { select: { title: true } },
        batch: { select: { name: true } },
      },
    }),
    prisma.assignment.findMany({
      where: { academyId },
      orderBy: { createdAt: "desc" },
      take: 40,
      select: {
        id: true,
        title: true,
        maxScore: true,
        dueAt: true,
        course: { select: { title: true } },
        submissions: {
          orderBy: { submittedAt: "desc" },
          take: 25,
          select: {
            id: true,
            submissionUrl: true,
            notes: true,
            score: true,
            feedback: true,
            status: true,
            user: { select: { name: true, email: true } },
          },
        },
      },
    }),
    prisma.assessment.findMany({
      where: { academyId },
      orderBy: { createdAt: "desc" },
      take: 40,
      select: {
        id: true,
        title: true,
        totalMarks: true,
        passMarks: true,
        course: { select: { title: true } },
        _count: { select: { attempts: true } },
      },
    }),
    prisma.feeInvoice.findMany({
      where: { academyId },
      orderBy: { createdAt: "desc" },
      take: 80,
      select: {
        id: true,
        invoiceNumber: true,
        title: true,
        amountMinor: true,
        currency: true,
        status: true,
        dueDate: true,
        paidAt: true,
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.announcement.findMany({
      where: { academyId },
      orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
      take: 30,
      select: {
        id: true,
        title: true,
        body: true,
        isPinned: true,
        publishedAt: true,
      },
    }),
    prisma.supportTicket.findMany({
      where: { academyId },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        subject: true,
        message: true,
        status: true,
        adminReply: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.certificate.findMany({
      where: { academyId },
      orderBy: { issuedAt: "desc" },
      take: 50,
      select: {
        id: true,
        certificateCode: true,
        recipientName: true,
        courseTitle: true,
        issuedAt: true,
      },
    }),
    prisma.order.aggregate({
      where: { academyId, status: OrderStatus.PAID },
      _sum: { totalAmountMinor: true },
    }),
  ]);

  return {
    academy,
    metrics: {
      studentCount: students.length,
      courseCount: courses.length,
      batchCount: batches.length,
      activeEnrollments: enrollments.filter((e) => e.status === EnrollmentStatus.ACTIVE).length,
      openTickets: tickets.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS").length,
      paidRevenueMinor: paidRevenueAgg._sum.totalAmountMinor ?? 0,
    },
    students,
    courses,
    batches,
    teachers,
    enrollments,
    sessions,
    materials,
    assignments,
    assessments,
    invoices,
    announcements,
    tickets,
    certificates,
  };
}

export async function updateMyAcademyProfile(
  actorId: string,
  academyId: string,
  input: z.infer<typeof updateMyAcademyProfileSchema>,
) {
  const updated = await prisma.$transaction(async (tx) => {
    const academy = await tx.academy.update({
      where: { id: academyId },
      data: {
        name: input.name,
        tagline: input.tagline || null,
        logoUrl: input.logoUrl || null,
      },
    });
    await recordAdminAudit(tx, {
      actorId,
      action: "ACADEMY_PROFILE_UPDATED",
      targetType: "academy",
      targetId: academyId,
    });
    return academy;
  });
  invalidateCacheTags(["academy:courses"]);
  return updated;
}

export async function registerStudentInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof registerAcademyStudentSchema>,
) {
  if (input.courseId) {
    await assertCourseInAcademy(academyId, input.courseId);
  }
  if (input.batchId) {
    await assertBatchInAcademy(academyId, input.batchId, input.courseId ?? undefined);
  }
  const passwordHash = await hashPassword(input.password);
  try {
    const student = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: input.name,
          email: input.email,
          phone: input.phone || null,
          passwordHash,
          emailVerifiedAt: new Date(),
          role: UserRole.USER,
          academyId: null,
          isActive: true,
        },
        select: { id: true, name: true, email: true, academyId: true },
      });

      if (input.courseId) {
        await tx.enrollment.create({
          data: {
            academyId,
            userId: user.id,
            courseId: input.courseId,
            batchId: input.batchId ?? null,
            source: EnrollmentSource.ADMIN_GRANT,
            grantedById: actorId,
            status: EnrollmentStatus.ACTIVE,
          },
        });
      }

      await recordAdminAudit(tx, {
        actorId,
        action: "ACADEMY_STUDENT_REGISTERED",
        targetType: "user",
        targetId: user.id,
        metadata: { academyId, email: user.email },
      });
      return user;
    });
    return student;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ConflictError("A user with this email already exists.");
    }
    throw err;
  }
}

export async function updateStudentInAcademy(
  actorId: string,
  academyId: string,
  studentId: string,
  input: z.infer<typeof updateAcademyStudentSchema>,
) {
  const student = await prisma.user.findFirst({
    where: {
      id: studentId,
      enrollments: { some: { academyId, status: EnrollmentStatus.ACTIVE } },
    },
    select: { id: true },
  });
  if (!student) {
    throw new NotFoundError("Student not found in your assigned academy.");
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.user.update({
      where: { id: studentId },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.phone !== undefined ? { phone: input.phone || null } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.emailVerified === true ? { emailVerifiedAt: new Date() } : {}),
      },
      select: { id: true, name: true, email: true, isActive: true, emailVerifiedAt: true },
    });
    if (input.isActive === false) {
      await tx.session.updateMany({
        where: { userId: studentId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    await recordAdminAudit(tx, {
      actorId,
      action: "ACADEMY_STUDENT_UPDATED",
      targetType: "user",
      targetId: studentId,
      metadata: { academyId },
    });
    return updated;
  });
}

export async function createAcademyCourse(
  actorId: string,
  academyId: string,
  input: z.infer<typeof createAcademyCourseSchema>,
) {
  try {
    const course = await prisma.$transaction(async (tx) => {
      const created = await tx.course.create({
        data: {
          academyId,
          ...input,
        },
      });
      await tx.courseCommunityLink.create({
        data: { courseId: created.id },
      });
      await tx.batch.create({
        data: {
          academyId,
          courseId: created.id,
          name: "Cohort 1",
          code: `${created.slug}-cohort-1`,
          scheduleSummary: created.scheduleSummary,
          instructorName: created.instructorName,
        },
      });
      await recordAdminAudit(tx, {
        actorId,
        action: "ACADEMY_COURSE_CREATED",
        targetType: "course",
        targetId: created.id,
        metadata: { academyId, slug: created.slug },
      });
      return created;
    });
    invalidateAcademyCourseCatalog(course.slug);
    return course;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ConflictError("A course with this slug already exists.");
    }
    throw err;
  }
}

export async function createBatchInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof upsertBatchSchema>,
) {
  await assertCourseInAcademy(academyId, input.courseId);
  if (input.teacherId) {
    await assertTeacherInAcademy(academyId, input.teacherId);
  }

  try {
    const batch = await prisma.$transaction(async (tx) => {
      const created = await tx.batch.create({
        data: {
          academyId,
          courseId: input.courseId,
          teacherId: input.teacherId ?? null,
          name: input.name,
          code: input.code,
          scheduleSummary: input.scheduleSummary || null,
          startsAt: input.startsAt ?? null,
          endsAt: input.endsAt ?? null,
          maxSeats: input.maxSeats ?? null,
          whatsappInviteUrl: input.whatsappInviteUrl || null,
          telegramInviteUrl: input.telegramInviteUrl || null,
          instructorName: input.instructorName || null,
          isEnrollmentOpen: input.isEnrollmentOpen,
          status: input.status,
        },
      });
      await recordAdminAudit(tx, {
        actorId,
        action: "BATCH_CREATED",
        targetType: "batch",
        targetId: created.id,
        metadata: { academyId, code: created.code },
      });
      return created;
    });
    invalidateCacheTags(["academy:courses"]);
    return batch;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ConflictError("A batch with this code already exists in your academy.");
    }
    throw err;
  }
}

export async function updateBatchInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof updateBatchSchema>,
) {
  const existing = await prisma.batch.findFirst({
    where: { id: input.id, academyId },
    select: { id: true, course: { select: { slug: true } } },
  });
  if (!existing) {
    throw new NotFoundError("Batch not found in your academy.");
  }

  await assertCourseInAcademy(academyId, input.courseId);
  if (input.teacherId) {
    await assertTeacherInAcademy(academyId, input.teacherId);
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const batch = await tx.batch.update({
        where: { id: input.id },
        data: {
          courseId: input.courseId,
          teacherId: input.teacherId ?? null,
          name: input.name,
          code: input.code,
          scheduleSummary: input.scheduleSummary || null,
          startsAt: input.startsAt ?? null,
          endsAt: input.endsAt ?? null,
          maxSeats: input.maxSeats ?? null,
          whatsappInviteUrl: input.whatsappInviteUrl || null,
          telegramInviteUrl: input.telegramInviteUrl || null,
          instructorName: input.instructorName || null,
          isEnrollmentOpen: input.isEnrollmentOpen,
          status: input.status,
        },
      });
      await recordAdminAudit(tx, {
        actorId,
        action: "BATCH_UPDATED",
        targetType: "batch",
        targetId: batch.id,
        metadata: { academyId, code: batch.code },
      });
      return batch;
    });
    invalidateCacheTags(["academy:courses"], [`/academy/courses/${existing.course.slug}`, `/academy/dashboard/${existing.course.slug}`]);
    return updated;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ConflictError("A batch with this code already exists in your academy.");
    }
    throw err;
  }
}

export async function createTeacherInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof upsertTeacherProfileSchema>,
) {
  return prisma.$transaction(async (tx) => {
    const created = await tx.teacherProfile.create({
      data: {
        academyId,
        name: input.name,
        email: input.email ? input.email : null,
        specialization: input.specialization || null,
        bio: input.bio || null,
        isActive: input.isActive,
      },
    });
    await recordAdminAudit(tx, {
      actorId,
      action: "TEACHER_PROFILE_CREATED",
      targetType: "teacher_profile",
      targetId: created.id,
      metadata: { academyId },
    });
    return created;
  });
}

export async function assignStudentEnrollmentInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof assignStudentBatchSchema>,
) {
  const [student, course] = await Promise.all([
    prisma.user.findFirst({
      where: { id: input.userId, academyId },
      select: { id: true, email: true },
    }),
    assertCourseInAcademy(academyId, input.courseId),
  ]);
  if (!student) {
    throw new NotFoundError("Student account not found in your academy.");
  }

  let batchId = input.batchId ?? null;
  if (batchId) {
    const validBatch = await prisma.batch.findFirst({
      where: { id: batchId, academyId, courseId: course.id },
      select: { id: true },
    });
    if (!validBatch) throw new ForbiddenError("Selected batch does not belong to this course.");
  } else {
    const firstBatch = await prisma.batch.findFirst({
      where: { academyId, courseId: course.id },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });
    batchId = firstBatch?.id ?? null;
  }

  const record = await prisma.$transaction(async (tx) => {
    let enrollment;
    if (input.action === "GRANT") {
      enrollment = await tx.enrollment.upsert({
        where: { userId_courseId: { userId: student.id, courseId: course.id } },
        update: {
          academyId,
          batchId,
          status: EnrollmentStatus.ACTIVE,
          source: EnrollmentSource.ADMIN_GRANT,
          grantedById: actorId,
          revokedAt: null,
          revokedReason: null,
        },
        create: {
          academyId,
          userId: student.id,
          courseId: course.id,
          batchId,
          source: EnrollmentSource.ADMIN_GRANT,
          grantedById: actorId,
          status: EnrollmentStatus.ACTIVE,
        },
      });
    } else {
      const existingEnrollment = await tx.enrollment.findUnique({
        where: { userId_courseId: { userId: student.id, courseId: course.id } },
        select: { id: true, academyId: true },
      });
      if (!existingEnrollment || existingEnrollment.academyId !== academyId) {
        throw new NotFoundError("Active enrollment not found for this student and course.");
      }
      enrollment = await tx.enrollment.update({
        where: { id: existingEnrollment.id },
        data: {
          status: EnrollmentStatus.REVOKED,
          revokedAt: new Date(),
          revokedReason: input.reason,
        },
      });
    }

    await recordAdminAudit(tx, {
      actorId,
      action: input.action === "GRANT" ? "ACADEMY_ENROLLMENT_GRANTED" : "ACADEMY_ENROLLMENT_REVOKED",
      targetType: "enrollment",
      targetId: enrollment.id,
      metadata: { academyId, batchId },
    });
    return enrollment;
  });

  invalidateCacheTags(["academy:courses"], [`/academy/dashboard/${course.slug}`]);
  return record;
}

export async function createSessionInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof createAcademySessionSchema>,
) {
  const course = await assertCourseInAcademy(academyId, input.courseId);
  if (input.batchId) {
    await assertBatchInAcademy(academyId, input.batchId, course.id);
  }
  return prisma.$transaction(async (tx) => {
    const created = await tx.classSession.create({
      data: {
        academyId,
        courseId: course.id,
        batchId: input.batchId ?? null,
        title: input.title,
        description: input.description || null,
        startsAt: input.startsAt,
        durationMinutes: input.durationMinutes,
        platform: input.platform,
        meetingUrl: input.meetingUrl || null,
        passcode: input.passcode || null,
        recordingUrl: input.recordingUrl || null,
        status: input.status,
        isPublished: true,
      },
    });
    await recordAdminAudit(tx, {
      actorId,
      action: "CLASS_SESSION_CREATED",
      targetType: "class_session",
      targetId: created.id,
      metadata: { academyId },
    });
    return created;
  });
}

export async function createMaterialInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof createStudyMaterialSchema>,
) {
  await assertCourseInAcademy(academyId, input.courseId);
  if (input.batchId) {
    await assertBatchInAcademy(academyId, input.batchId, input.courseId);
  }
  return prisma.$transaction(async (tx) => {
    const created = await tx.studyMaterial.create({
      data: {
        academyId,
        courseId: input.courseId,
        batchId: input.batchId ?? null,
        title: input.title,
        kind: input.kind,
        description: input.description || null,
        resourceUrl: input.resourceUrl,
      },
    });
    await recordAdminAudit(tx, {
      actorId,
      action: "STUDY_MATERIAL_CREATED",
      targetType: "study_material",
      targetId: created.id,
      metadata: { academyId },
    });
    return created;
  });
}

export async function markAttendanceInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof markAttendanceSchema>,
) {
  const session = await prisma.classSession.findFirst({
    where: { id: input.sessionId, academyId },
    select: { id: true },
  });
  if (!session) throw new ForbiddenError("Class session does not belong to your academy.");
  await assertUserInAcademy(academyId, input.userId);

  return prisma.$transaction(async (tx) => {
    const rec = await tx.attendanceRecord.upsert({
      where: { sessionId_userId: { sessionId: input.sessionId, userId: input.userId } },
      update: { status: input.status, remarks: input.remarks || null, markedAt: new Date() },
      create: {
        academyId,
        sessionId: input.sessionId,
        userId: input.userId,
        status: input.status,
        remarks: input.remarks || null,
      },
    });
    await recordAdminAudit(tx, {
      actorId,
      action: "ATTENDANCE_MARKED",
      targetType: "attendance",
      targetId: rec.id,
      metadata: { academyId, status: input.status },
    });
    return rec;
  });
}

export async function createAssignmentInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof createAssignmentSchema>,
) {
  await assertCourseInAcademy(academyId, input.courseId);
  if (input.batchId) {
    await assertBatchInAcademy(academyId, input.batchId, input.courseId);
  }
  return prisma.$transaction(async (tx) => {
    const created = await tx.assignment.create({
      data: {
        academyId,
        courseId: input.courseId,
        batchId: input.batchId ?? null,
        title: input.title,
        description: input.description,
        dueAt: input.dueAt ?? null,
        maxScore: input.maxScore,
      },
    });
    await recordAdminAudit(tx, {
      actorId,
      action: "ASSIGNMENT_CREATED",
      targetType: "assignment",
      targetId: created.id,
      metadata: { academyId },
    });
    return created;
  });
}

export async function gradeSubmissionInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof gradeAssignmentSchema>,
) {
  const submission = await prisma.assignmentSubmission.findFirst({
    where: { id: input.submissionId, assignment: { academyId } },
    select: { id: true },
  });
  if (!submission) throw new NotFoundError("Submission not found in your academy.");

  return prisma.assignmentSubmission.update({
    where: { id: input.submissionId },
    data: {
      score: input.score,
      feedback: input.feedback || null,
      status: AssignmentSubmissionStatus.GRADED,
      gradedById: actorId,
      gradedAt: new Date(),
    },
  });
}

export async function createAssessmentInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof createAssessmentSchema>,
) {
  await assertCourseInAcademy(academyId, input.courseId);
  if (input.batchId) {
    await assertBatchInAcademy(academyId, input.batchId, input.courseId);
  }
  const totalMarks = input.questions.reduce((acc, q) => acc + q.marks, 0);
  return prisma.$transaction(async (tx) => {
    const created = await tx.assessment.create({
      data: {
        academyId,
        courseId: input.courseId,
        batchId: input.batchId ?? null,
        title: input.title,
        description: input.description || null,
        questionsJson: input.questions as Prisma.InputJsonValue,
        totalMarks,
        passMarks: Math.min(input.passMarks, totalMarks),
      },
    });
    await recordAdminAudit(tx, {
      actorId,
      action: "ASSESSMENT_CREATED",
      targetType: "assessment",
      targetId: created.id,
      metadata: { academyId },
    });
    return created;
  });
}

export async function createInvoiceInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof createFeeInvoiceSchema>,
) {
  const student = await assertUserInAcademy(academyId, input.userId);
  if (input.courseId) {
    await assertCourseInAcademy(academyId, input.courseId);
  }
  if (input.batchId) {
    await assertBatchInAcademy(academyId, input.batchId, input.courseId ?? undefined);
  }

  const invoiceNumber = `INV-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`;
  return prisma.$transaction(async (tx) => {
    const created = await tx.feeInvoice.create({
      data: {
        invoiceNumber,
        academyId,
        userId: student.id,
        courseId: input.courseId ?? null,
        batchId: input.batchId ?? null,
        title: input.title,
        amountMinor: input.amountMinor,
        currency: input.currency,
        dueDate: input.dueDate ?? null,
        paidAt: input.status === InvoiceStatus.PAID ? new Date() : null,
        status: input.status,
        notes: input.notes || null,
      },
    });
    await recordAdminAudit(tx, {
      actorId,
      action: "FEE_INVOICE_CREATED",
      targetType: "fee_invoice",
      targetId: created.id,
      metadata: { academyId, invoiceNumber },
    });
    return created;
  });
}

export async function updateInvoiceInAcademy(
  actorId: string,
  academyId: string,
  invoiceId: string,
  input: z.infer<typeof updateFeeInvoiceSchema>,
) {
  const existing = await prisma.feeInvoice.findFirst({
    where: { id: invoiceId, academyId },
    select: { id: true },
  });
  if (!existing) throw new NotFoundError("Invoice not found in your academy.");

  return prisma.feeInvoice.update({
    where: { id: invoiceId },
    data: {
      status: input.status,
      ...(input.status === InvoiceStatus.PAID ? { paidAt: new Date() } : {}),
      ...(input.notes !== undefined ? { notes: input.notes || null } : {}),
    },
  });
}

export async function issueCertificateInAcademy(
  actorId: string,
  academyId: string,
  input: z.infer<typeof issueCertificateSchema>,
) {
  const [student, course, academy] = await Promise.all([
    assertUserInAcademy(academyId, input.userId),
    assertCourseInAcademy(academyId, input.courseId),
    prisma.academy.findUnique({ where: { id: academyId }, select: { name: true } }),
  ]);
  if (input.batchId) {
    await assertBatchInAcademy(academyId, input.batchId, course.id);
  }
  if (!academy) throw new NotFoundError("Academy not found.");

  const certificateCode = `VEY-CERT-${randomUUID().slice(0, 8).toUpperCase()}`;
  return prisma.$transaction(async (tx) => {
    const cert = await tx.certificate.upsert({
      where: { userId_courseId: { userId: student.id, courseId: course.id } },
      update: {
        batchId: input.batchId ?? null,
        recipientName: student.name,
        courseTitle: course.title,
        academyName: academy.name,
      },
      create: {
        certificateCode,
        academyId,
        userId: student.id,
        courseId: course.id,
        batchId: input.batchId ?? null,
        recipientName: student.name,
        courseTitle: course.title,
        academyName: academy.name,
      },
    });
    await recordAdminAudit(tx, {
      actorId,
      action: "CERTIFICATE_ISSUED",
      targetType: "certificate",
      targetId: cert.id,
      metadata: { academyId, certificateCode: cert.certificateCode },
    });
    return cert;
  });
}

export async function replySupportTicketInAcademy(
  actorId: string,
  academyId: string,
  ticketId: string,
  input: z.infer<typeof replySupportTicketSchema>,
) {
  const existing = await prisma.supportTicket.findFirst({
    where: { id: ticketId, academyId },
    select: { id: true },
  });
  if (!existing) throw new NotFoundError("Support ticket not found in your academy.");

  return prisma.supportTicket.update({
    where: { id: ticketId },
    data: {
      status: input.status,
      adminReply: input.adminReply,
      repliedById: actorId,
    },
  });
}
