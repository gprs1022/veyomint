import { z } from "zod";
import {
  AcademyStatus,
  AttendanceStatus,
  InvoiceStatus,
  PublishStatus,
  SessionPlatform,
  SessionStatus,
  SubscriptionStatus,
  TicketStatus,
  UserRole,
} from "@prisma/client";

const optionalHttpUrl = z
  .string()
  .trim()
  .url("Enter a valid URL starting with https:// or http://")
  .refine((v) => v.startsWith("https://") || v.startsWith("http://"), "Must be HTTP(S) URL")
  .optional()
  .nullable()
  .or(z.literal(""));

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(100)
  .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only");

// --- Super Admin Schemas ---

export const createAcademySchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(160),
  tagline: z.string().trim().max(300).optional().nullable(),
  logoUrl: z.string().trim().max(300).optional().nullable(),
  planTier: z.string().trim().min(2).max(60).default("STARTER"),
  status: z.nativeEnum(AcademyStatus).default(AcademyStatus.ACTIVE),
  subscriptionStatus: z.nativeEnum(SubscriptionStatus).default(SubscriptionStatus.ACTIVE),
});

export const updateAcademySchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  tagline: z.string().trim().max(300).optional().nullable(),
  logoUrl: z.string().trim().max(300).optional().nullable(),
  status: z.nativeEnum(AcademyStatus).optional(),
  planTier: z.string().trim().min(2).max(60).optional(),
  subscriptionStatus: z.nativeEnum(SubscriptionStatus).optional(),
});

export const createAcademyAdminSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
  academyId: z.string().uuid(),
});

export const updateAcademyAdminSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  academyId: z.string().uuid().optional(),
  isActive: z.boolean().optional(),
});

export const superAdminUserSearchSchema = z.object({
  email: z.string().trim().min(3).max(200),
});

export const patchUserAccessSchema = z
  .object({
    role: z.nativeEnum(UserRole),
    staffAcademyId: z.string().uuid().nullable().optional(),
    reason: z.string().trim().min(3).max(500),
    expectedUpdatedAt: z.string().datetime(),
  })
  .superRefine((data, ctx) => {
    if (data.role === UserRole.ACADEMY_ADMIN && !data.staffAcademyId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Academy Admin requires staffAcademyId.",
        path: ["staffAcademyId"],
      });
    }
    if (data.role !== UserRole.ACADEMY_ADMIN && data.staffAcademyId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "staffAcademyId only applies to Academy Admin.",
        path: ["staffAcademyId"],
      });
    }
  });

export const createAnnouncementSchema = z.object({
  title: z.string().trim().min(3).max(180),
  body: z.string().trim().min(5).max(3000),
  targetRole: z.nativeEnum(UserRole).optional().nullable(),
  isPinned: z.boolean().default(false),
  academyId: z.string().uuid().optional().nullable(),
});

// --- Academy Admin Schemas (Strictly Tenant-Scoped) ---

export const updateMyAcademyProfileSchema = z.object({
  name: z.string().trim().min(2).max(160),
  tagline: z.string().trim().max(300).optional().nullable(),
  logoUrl: z.string().trim().max(300).optional().nullable(),
});

export const registerAcademyStudentSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().max(24).optional().nullable(),
  password: z.string().min(8).max(128),
  courseId: z.string().uuid().optional(),
  batchId: z.string().uuid().optional(),
});

export const updateAcademyStudentSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(24).optional().nullable(),
  isActive: z.boolean().optional(),
  emailVerified: z.boolean().optional(),
});

export const upsertTeacherProfileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().optional().nullable().or(z.literal("")),
  specialization: z.string().trim().max(200).optional().nullable(),
  bio: z.string().trim().max(1500).optional().nullable(),
  isActive: z.boolean().default(true),
});

export const upsertBatchSchema = z.object({
  courseId: z.string().uuid(),
  teacherId: z.string().uuid().optional().nullable(),
  name: z.string().trim().min(2).max(140),
  code: slugSchema,
  scheduleSummary: z.string().trim().max(200).optional().nullable(),
  startsAt: z.coerce.date().optional().nullable(),
  endsAt: z.coerce.date().optional().nullable(),
  maxSeats: z.coerce.number().int().positive().optional().nullable(),
  whatsappInviteUrl: optionalHttpUrl,
  telegramInviteUrl: optionalHttpUrl,
  instructorName: z.string().trim().max(140).optional().nullable(),
  isEnrollmentOpen: z.boolean().default(true),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.PUBLISHED),
});

export const updateBatchSchema = upsertBatchSchema.extend({
  id: z.string().uuid(),
});

export const assignStudentBatchSchema = z.object({
  userId: z.string().uuid(),
  courseId: z.string().uuid(),
  batchId: z.string().uuid().optional().nullable(),
  action: z.enum(["GRANT", "REVOKE"]).default("GRANT"),
  reason: z.string().trim().max(300).default("Managed by Academy Admin"),
});

export const createAcademyCourseSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(3).max(180),
  subtitle: z.string().trim().min(5).max(400),
  descriptionMd: z.string().trim().min(10),
  category: z.string().trim().min(2).max(60).default("animation"),
  level: z.string().trim().min(2).max(80).default("Beginner to Intermediate"),
  thumbnailUrl: z.string().trim().min(1).default("/banner.png"),
  priceMinor: z.coerce.number().int().min(0),
  compareAtMinor: z.coerce.number().int().min(0).optional().nullable(),
  currency: z.string().trim().length(3).toUpperCase().default("INR"),
  durationLabel: z.string().trim().min(2).max(100),
  scheduleSummary: z.string().trim().min(2).max(160),
  instructorName: z.string().trim().min(2).max(120),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.PUBLISHED),
});

export const createAcademySessionSchema = z.object({
  courseId: z.string().uuid(),
  batchId: z.string().uuid().optional().nullable(),
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().max(2000).optional().nullable(),
  startsAt: z.coerce.date(),
  durationMinutes: z.coerce.number().int().min(5).max(600).default(60),
  platform: z.nativeEnum(SessionPlatform).default(SessionPlatform.GOOGLE_MEET),
  meetingUrl: optionalHttpUrl,
  passcode: z.string().trim().max(60).optional().nullable(),
  recordingUrl: optionalHttpUrl,
  status: z.nativeEnum(SessionStatus).default(SessionStatus.SCHEDULED),
});

export const createStudyMaterialSchema = z.object({
  courseId: z.string().uuid(),
  batchId: z.string().uuid().optional().nullable(),
  title: z.string().trim().min(2).max(180),
  kind: z.enum(["VIDEO", "DOCUMENT", "RESOURCE"]).default("DOCUMENT"),
  description: z.string().trim().max(1000).optional().nullable(),
  resourceUrl: z
    .string()
    .trim()
    .url("Valid URL is required")
    .refine((v) => v.startsWith("https://") || v.startsWith("http://")),
});

export const markAttendanceSchema = z.object({
  sessionId: z.string().uuid(),
  userId: z.string().uuid(),
  status: z.nativeEnum(AttendanceStatus),
  remarks: z.string().trim().max(300).optional().nullable(),
});

export const createAssignmentSchema = z.object({
  courseId: z.string().uuid(),
  batchId: z.string().uuid().optional().nullable(),
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().min(5).max(3000),
  dueAt: z.coerce.date().optional().nullable(),
  maxScore: z.coerce.number().int().min(1).max(1000).default(100),
});

export const gradeAssignmentSchema = z.object({
  submissionId: z.string().uuid(),
  score: z.coerce.number().int().min(0).max(1000),
  feedback: z.string().trim().max(2000).optional().nullable(),
});

export const createAssessmentSchema = z.object({
  courseId: z.string().uuid(),
  batchId: z.string().uuid().optional().nullable(),
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().max(1000).optional().nullable(),
  questions: z
    .array(
      z.object({
        prompt: z.string().trim().min(2),
        options: z.array(z.string().trim().min(1)).min(2).max(6),
        correctIndex: z.coerce.number().int().min(0).max(5),
        marks: z.coerce.number().int().min(1).max(100).default(10),
      }),
    )
    .min(1)
    .max(50),
  passMarks: z.coerce.number().int().min(0).default(10),
});

export const createFeeInvoiceSchema = z.object({
  userId: z.string().uuid(),
  courseId: z.string().uuid().optional().nullable(),
  batchId: z.string().uuid().optional().nullable(),
  title: z.string().trim().min(2).max(180),
  amountMinor: z.coerce.number().int().min(0),
  currency: z.string().trim().length(3).toUpperCase().default("INR"),
  dueDate: z.coerce.date().optional().nullable(),
  status: z.nativeEnum(InvoiceStatus).default(InvoiceStatus.PENDING),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const updateFeeInvoiceSchema = z.object({
  status: z.nativeEnum(InvoiceStatus),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const issueCertificateSchema = z.object({
  userId: z.string().uuid(),
  courseId: z.string().uuid(),
  batchId: z.string().uuid().optional().nullable(),
});

export const replySupportTicketSchema = z.object({
  status: z.nativeEnum(TicketStatus),
  adminReply: z.string().trim().min(2).max(3000),
});

// --- Student Action Schemas ---

export const updateStudentProfileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(24).optional().nullable(),
});

export const changeStudentPasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
  revokeOtherSessions: z.boolean().default(true),
});

export const toggleLessonProgressSchema = z.object({
  lessonId: z.string().uuid(),
  completed: z.boolean(),
});

export const submitAssignmentSchema = z.object({
  assignmentId: z.string().uuid(),
  submissionUrl: z
    .string()
    .trim()
    .url("Enter a valid URL starting with https:// or http://")
    .refine((v) => v.startsWith("https://") || v.startsWith("http://")),
  notes: z.string().trim().max(2000).optional().nullable(),
});

export const submitAssessmentAttemptSchema = z.object({
  assessmentId: z.string().uuid(),
  answers: z.array(z.coerce.number().int().min(0).max(5)),
});

export const createSupportTicketSchema = z.object({
  academyId: z.string().uuid(),
  subject: z.string().trim().min(3).max(180),
  message: z.string().trim().min(10).max(3000),
});
