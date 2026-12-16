import { NextRequest } from "next/server";
import { EnrollmentStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { requireEnrolledStudent, requireUser } from "@/lib/auth/guards";
import {
  apiOk,
  ForbiddenError,
  handleApiError,
  NotFoundError,
  PRIVATE_NO_STORE_HEADERS,
  UnauthorizedError,
} from "@/lib/http";
import {
  changeStudentPasswordSchema,
  createSupportTicketSchema,
  submitAssessmentAttemptSchema,
  submitAssignmentSchema,
  toggleLessonProgressSchema,
  updateStudentProfileSchema,
} from "@/modules/academy/academy.schema";

export const dynamic = "force-dynamic";

const studentActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("UPDATE_PROFILE"), data: updateStudentProfileSchema }),
  z.object({ action: z.literal("CHANGE_PASSWORD"), data: changeStudentPasswordSchema }),
  z.object({ action: z.literal("TOGGLE_LESSON"), data: toggleLessonProgressSchema }),
  z.object({ action: z.literal("SUBMIT_ASSIGNMENT"), data: submitAssignmentSchema }),
  z.object({ action: z.literal("SUBMIT_ASSESSMENT"), data: submitAssessmentAttemptSchema }),
  z.object({ action: z.literal("CREATE_TICKET"), data: createSupportTicketSchema }),
]);

interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  marks: number;
}

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const payload = studentActionSchema.parse(await req.json());

    if (payload.action === "UPDATE_PROFILE") {
      const session = await requireUser();
      const updated = await prisma.user.update({
        where: { id: session.user.id },
        data: {
          name: payload.data.name,
          phone: payload.data.phone ? payload.data.phone : null,
        },
        select: { id: true, name: true, phone: true, email: true },
      });
      return apiOk({ user: updated }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
    }

    if (payload.action === "CHANGE_PASSWORD") {
      const session = await requireUser();
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { passwordHash: true },
      });
      if (!user?.passwordHash) {
        throw new UnauthorizedError("Password login is not enabled on this account.");
      }
      const valid = await verifyPassword(payload.data.currentPassword, user.passwordHash);
      if (!valid) {
        throw new UnauthorizedError("Current password is incorrect.");
      }
      const nextHash = await hashPassword(payload.data.newPassword);
      await prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: session.user.id },
          data: { passwordHash: nextHash },
        });
        if (payload.data.revokeOtherSessions) {
          await tx.session.updateMany({
            where: {
              userId: session.user.id,
              id: { not: session.sessionId },
              revokedAt: null,
            },
            data: { revokedAt: new Date() },
          });
        }
      });
      return apiOk({ updated: true }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
    }

    if (payload.action === "TOGGLE_LESSON") {
      const lesson = await prisma.courseLesson.findUnique({
        where: { id: payload.data.lessonId },
        select: { id: true, module: { select: { courseId: true } } },
      });
      if (!lesson) throw new NotFoundError("Lesson not found.");
      const session = await requireEnrolledStudent(lesson.module.courseId);

      if (payload.data.completed) {
        await prisma.lessonProgress.upsert({
          where: { userId_lessonId: { userId: session.user.id, lessonId: lesson.id } },
          update: { completedAt: new Date() },
          create: { userId: session.user.id, lessonId: lesson.id },
        });
      } else {
        await prisma.lessonProgress.deleteMany({
          where: { userId: session.user.id, lessonId: lesson.id },
        });
      }
      return apiOk(
        { lessonId: lesson.id, completed: payload.data.completed },
        { status: 200, headers: PRIVATE_NO_STORE_HEADERS },
      );
    }

    if (payload.action === "SUBMIT_ASSIGNMENT") {
      const assignment = await prisma.assignment.findUnique({
        where: { id: payload.data.assignmentId },
        select: { id: true, courseId: true },
      });
      if (!assignment) throw new NotFoundError("Assignment not found.");
      const session = await requireEnrolledStudent(assignment.courseId);

      const submission = await prisma.assignmentSubmission.upsert({
        where: {
          assignmentId_userId: { assignmentId: assignment.id, userId: session.user.id },
        },
        update: {
          submissionUrl: payload.data.submissionUrl,
          notes: payload.data.notes || null,
          status: "SUBMITTED",
          submittedAt: new Date(),
        },
        create: {
          assignmentId: assignment.id,
          userId: session.user.id,
          submissionUrl: payload.data.submissionUrl,
          notes: payload.data.notes || null,
        },
      });
      return apiOk({ submission }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
    }

    if (payload.action === "SUBMIT_ASSESSMENT") {
      const assessment = await prisma.assessment.findUnique({
        where: { id: payload.data.assessmentId },
        select: { id: true, courseId: true, questionsJson: true, passMarks: true },
      });
      if (!assessment) throw new NotFoundError("Assessment not found.");
      const session = await requireEnrolledStudent(assessment.courseId);

      const questions = Array.isArray(assessment.questionsJson)
        ? (assessment.questionsJson as unknown as QuizQuestion[])
        : [];
      let score = 0;
      questions.forEach((q, idx) => {
        if (payload.data.answers[idx] === q.correctIndex) {
          score += Number(q.marks ?? 0);
        }
      });
      const passed = score >= assessment.passMarks;

      const attempt = await prisma.assessmentAttempt.create({
        data: {
          assessmentId: assessment.id,
          userId: session.user.id,
          answersJson: payload.data.answers,
          score,
          passed,
        },
      });
      return apiOk({ attempt }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
    }

    if (payload.action === "CREATE_TICKET") {
      const session = await requireUser();
      const isMember =
        session.user.academyId === payload.data.academyId ||
        Boolean(
          await prisma.enrollment.findFirst({
            where: {
              userId: session.user.id,
              academyId: payload.data.academyId,
              status: EnrollmentStatus.ACTIVE,
            },
            select: { id: true },
          }),
        );
      if (!isMember) {
        throw new ForbiddenError("You can only open support tickets for your enrolled academy.");
      }

      const ticket = await prisma.supportTicket.create({
        data: {
          academyId: payload.data.academyId,
          userId: session.user.id,
          subject: payload.data.subject,
          message: payload.data.message,
        },
      });
      return apiOk({ ticket }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
    }

    throw new ForbiddenError("Unsupported action.");
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
