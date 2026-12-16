-- CreateEnum
CREATE TYPE "academy_status" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'DEACTIVATED');

-- CreateEnum
CREATE TYPE "subscription_status" AS ENUM ('TRIAL', 'ACTIVE', 'PAST_DUE', 'CANCELLED');

-- CreateEnum
CREATE TYPE "invoice_status" AS ENUM ('PENDING', 'PAID', 'OVERDUE', 'WAIVED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "attendance_status" AS ENUM ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED');

-- CreateEnum
CREATE TYPE "ticket_status" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "assignment_submission_status" AS ENUM ('SUBMITTED', 'GRADED', 'RESUBMIT_REQUESTED');

-- Evolve UserRole strictly to 3 roles: STUDENT, ACADEMY_ADMIN, SUPER_ADMIN
CREATE TYPE "user_role_v2" AS ENUM ('STUDENT', 'ACADEMY_ADMIN', 'SUPER_ADMIN');
ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "users"
  ALTER COLUMN "role" TYPE "user_role_v2"
  USING (
    CASE "role"::text
      WHEN 'ADMIN' THEN 'SUPER_ADMIN'::"user_role_v2"
      ELSE 'STUDENT'::"user_role_v2"
    END
  );
DROP TYPE "user_role";
ALTER TYPE "user_role_v2" RENAME TO "user_role";
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'STUDENT'::"user_role";

-- CreateTable: academies
CREATE TABLE "academies" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tagline" TEXT,
    "logo_url" TEXT,
    "status" "academy_status" NOT NULL DEFAULT 'PENDING',
    "plan_tier" TEXT NOT NULL DEFAULT 'STARTER',
    "subscription_status" "subscription_status" NOT NULL DEFAULT 'ACTIVE',
    "branding_json" JSONB NOT NULL DEFAULT '{}',
    "settings_json" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "academies_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "academies_slug_key" ON "academies"("slug");
CREATE INDEX "idx_academies_status" ON "academies"("status");

-- Seed canonical Veyomint Academy tenant row for zero-loss backfill
INSERT INTO "academies" ("slug", "name", "tagline", "logo_url", "status", "plan_tier", "subscription_status", "updated_at")
VALUES (
  'veyomint',
  'Veyomint Academy',
  'Practical 2D Animation, Creative Production & Modern Software Engineering Cohorts',
  '/logo.png',
  'ACTIVE'::"academy_status",
  'ENTERPRISE',
  'ACTIVE'::"subscription_status",
  CURRENT_TIMESTAMP
)
ON CONFLICT ("slug") DO NOTHING;

-- CreateTable: teacher_profiles (assignable Academy resource, non-auth)
CREATE TABLE "teacher_profiles" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "academy_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" CITEXT,
    "specialization" TEXT,
    "bio" TEXT,
    "avatar_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "teacher_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable: batches
CREATE TABLE "batches" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "academy_id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "teacher_id" UUID,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "starts_at" TIMESTAMPTZ,
    "ends_at" TIMESTAMPTZ,
    "schedule_summary" TEXT,
    "max_seats" INTEGER,
    "whatsapp_invite_url" TEXT,
    "telegram_invite_url" TEXT,
    "instructor_name" TEXT,
    "is_enrollment_open" BOOLEAN NOT NULL DEFAULT true,
    "status" "publish_status" NOT NULL DEFAULT 'PUBLISHED',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "batches_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "batches_academy_id_code_key" ON "batches"("academy_id", "code");

-- Alter existing tables to add tenant & batch links safely
ALTER TABLE "users" ADD COLUMN "academy_id" UUID;
ALTER TABLE "courses" ADD COLUMN "academy_id" UUID;
ALTER TABLE "orders" ADD COLUMN "academy_id" UUID, ADD COLUMN "batch_id" UUID;
ALTER TABLE "enrollments" ADD COLUMN "academy_id" UUID, ADD COLUMN "batch_id" UUID;
ALTER TABLE "class_sessions" ADD COLUMN "academy_id" UUID, ADD COLUMN "batch_id" UUID;
ALTER TABLE "outbox_jobs" ADD COLUMN "academy_id" UUID;
ALTER TABLE "admin_audit_logs" ADD COLUMN "academy_id" UUID;
ALTER TABLE "course_lessons" ADD COLUMN "video_url" TEXT, ADD COLUMN "attachment_url" TEXT;

-- Backfill existing tenant FKs to Veyomint Academy
UPDATE "courses"
SET "academy_id" = (SELECT "id" FROM "academies" WHERE "slug" = 'veyomint' LIMIT 1)
WHERE "academy_id" IS NULL;

UPDATE "orders" o
SET "academy_id" = COALESCE(
  (SELECT c."academy_id" FROM "courses" c WHERE c."id" = o."course_id"),
  (SELECT "id" FROM "academies" WHERE "slug" = 'veyomint' LIMIT 1)
)
WHERE o."academy_id" IS NULL;

UPDATE "enrollments" e
SET "academy_id" = COALESCE(
  (SELECT c."academy_id" FROM "courses" c WHERE c."id" = e."course_id"),
  (SELECT "id" FROM "academies" WHERE "slug" = 'veyomint' LIMIT 1)
)
WHERE e."academy_id" IS NULL;

UPDATE "class_sessions" cs
SET "academy_id" = COALESCE(
  (SELECT c."academy_id" FROM "courses" c WHERE c."id" = cs."course_id"),
  (SELECT "id" FROM "academies" WHERE "slug" = 'veyomint' LIMIT 1)
)
WHERE cs."academy_id" IS NULL;

UPDATE "users"
SET "academy_id" = (SELECT "id" FROM "academies" WHERE "slug" = 'veyomint' LIMIT 1)
WHERE "role" = 'STUDENT'::"user_role" AND "academy_id" IS NULL;

-- Create a default Founding Cohort batch for every existing course
INSERT INTO "batches" (
  "academy_id",
  "course_id",
  "name",
  "code",
  "schedule_summary",
  "max_seats",
  "whatsapp_invite_url",
  "telegram_invite_url",
  "instructor_name",
  "is_enrollment_open",
  "status",
  "updated_at"
)
SELECT
  c."academy_id",
  c."id",
  'Founding Cohort',
  c."slug" || '-cohort-1',
  c."schedule_summary",
  c."max_seats",
  cl."whatsapp_invite_url",
  cl."telegram_invite_url",
  c."instructor_name",
  c."is_enrollment_open",
  'PUBLISHED'::"publish_status",
  CURRENT_TIMESTAMP
FROM "courses" c
LEFT JOIN "course_community_links" cl ON cl."course_id" = c."id"
ON CONFLICT ("academy_id", "code") DO NOTHING;

-- Link existing orders, enrollments, and class sessions to their course's default batch
UPDATE "enrollments" e
SET "batch_id" = (
  SELECT b."id" FROM "batches" b WHERE b."course_id" = e."course_id" ORDER BY b."created_at" ASC LIMIT 1
)
WHERE e."batch_id" IS NULL;

UPDATE "orders" o
SET "batch_id" = (
  SELECT b."id" FROM "batches" b WHERE b."course_id" = o."course_id" ORDER BY b."created_at" ASC LIMIT 1
)
WHERE o."batch_id" IS NULL;

UPDATE "class_sessions" cs
SET "batch_id" = (
  SELECT b."id" FROM "batches" b WHERE b."course_id" = cs."course_id" ORDER BY b."created_at" ASC LIMIT 1
)
WHERE cs."batch_id" IS NULL;

-- Enforce NOT NULL on strict tenant-owned operational tables
ALTER TABLE "courses" ALTER COLUMN "academy_id" SET NOT NULL;
ALTER TABLE "orders" ALTER COLUMN "academy_id" SET NOT NULL;
ALTER TABLE "enrollments" ALTER COLUMN "academy_id" SET NOT NULL;
ALTER TABLE "class_sessions" ALTER COLUMN "academy_id" SET NOT NULL;

-- CreateTable: course_subjects
CREATE TABLE "course_subjects" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "course_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "course_subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable: lesson_progress
CREATE TABLE "lesson_progress" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "lesson_id" UUID NOT NULL,
    "completed_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lesson_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable: study_materials
CREATE TABLE "study_materials" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "academy_id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "batch_id" UUID,
    "title" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'DOCUMENT',
    "description" TEXT,
    "resource_url" TEXT NOT NULL,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "study_materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable: attendance_records
CREATE TABLE "attendance_records" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "academy_id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "status" "attendance_status" NOT NULL DEFAULT 'PRESENT',
    "remarks" TEXT,
    "marked_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attendance_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable: assignments
CREATE TABLE "assignments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "academy_id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "batch_id" UUID,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "due_at" TIMESTAMPTZ,
    "max_score" INTEGER NOT NULL DEFAULT 100,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable: assignment_submissions
CREATE TABLE "assignment_submissions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "assignment_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "submission_url" TEXT NOT NULL,
    "notes" TEXT,
    "score" INTEGER,
    "feedback" TEXT,
    "status" "assignment_submission_status" NOT NULL DEFAULT 'SUBMITTED',
    "graded_by_id" UUID,
    "submitted_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "graded_at" TIMESTAMPTZ,

    CONSTRAINT "assignment_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable: assessments
CREATE TABLE "assessments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "academy_id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "batch_id" UUID,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "questions_json" JSONB NOT NULL DEFAULT '[]',
    "total_marks" INTEGER NOT NULL DEFAULT 100,
    "pass_marks" INTEGER NOT NULL DEFAULT 40,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable: assessment_attempts
CREATE TABLE "assessment_attempts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "assessment_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "answers_json" JSONB NOT NULL DEFAULT '[]',
    "score" INTEGER NOT NULL DEFAULT 0,
    "passed" BOOLEAN NOT NULL DEFAULT false,
    "submitted_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assessment_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable: fee_invoices
CREATE TABLE "fee_invoices" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "invoice_number" TEXT NOT NULL,
    "academy_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "course_id" UUID,
    "batch_id" UUID,
    "order_id" UUID,
    "title" TEXT NOT NULL,
    "amount_minor" INTEGER NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'INR',
    "due_date" TIMESTAMPTZ,
    "paid_at" TIMESTAMPTZ,
    "status" "invoice_status" NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fee_invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable: announcements
CREATE TABLE "announcements" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "academy_id" UUID,
    "created_by_id" UUID,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "target_role" "user_role",
    "is_pinned" BOOLEAN NOT NULL DEFAULT false,
    "published_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

-- CreateTable: support_tickets
CREATE TABLE "support_tickets" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "academy_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" "ticket_status" NOT NULL DEFAULT 'OPEN',
    "admin_reply" TEXT,
    "replied_by_id" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "support_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable: certificates
CREATE TABLE "certificates" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "certificate_code" TEXT NOT NULL,
    "academy_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "batch_id" UUID,
    "recipient_name" TEXT NOT NULL,
    "course_title" TEXT NOT NULL,
    "academy_name" TEXT NOT NULL,
    "issued_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "certificates_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE INDEX "idx_users_academy_role" ON "users"("academy_id", "role");
CREATE INDEX "idx_teachers_academy_active" ON "teacher_profiles"("academy_id", "is_active");
CREATE INDEX "idx_courses_academy_status" ON "courses"("academy_id", "status", "sort_order");
CREATE INDEX "idx_batches_academy_course" ON "batches"("academy_id", "course_id", "status");
CREATE INDEX "idx_subjects_course" ON "course_subjects"("course_id", "sort_order");
CREATE UNIQUE INDEX "lesson_progress_user_id_lesson_id_key" ON "lesson_progress"("user_id", "lesson_id");
CREATE INDEX "idx_lesson_progress_user" ON "lesson_progress"("user_id");
CREATE INDEX "idx_class_sessions_academy_course" ON "class_sessions"("academy_id", "course_id", "is_published", "starts_at");
CREATE INDEX "idx_orders_academy_status" ON "orders"("academy_id", "status", "created_at" DESC);
CREATE INDEX "idx_enrollments_academy_status" ON "enrollments"("academy_id", "status");
CREATE INDEX "idx_materials_academy_course" ON "study_materials"("academy_id", "course_id");
CREATE UNIQUE INDEX "attendance_records_session_id_user_id_key" ON "attendance_records"("session_id", "user_id");
CREATE INDEX "idx_attendance_academy_user" ON "attendance_records"("academy_id", "user_id");
CREATE INDEX "idx_assignments_academy_course" ON "assignments"("academy_id", "course_id");
CREATE UNIQUE INDEX "assignment_submissions_assignment_id_user_id_key" ON "assignment_submissions"("assignment_id", "user_id");
CREATE INDEX "idx_assignment_subs_user" ON "assignment_submissions"("user_id");
CREATE INDEX "idx_assessments_academy_course" ON "assessments"("academy_id", "course_id");
CREATE INDEX "idx_attempts_assessment_user" ON "assessment_attempts"("assessment_id", "user_id");
CREATE UNIQUE INDEX "fee_invoices_invoice_number_key" ON "fee_invoices"("invoice_number");
CREATE INDEX "idx_fee_invoices_academy_user" ON "fee_invoices"("academy_id", "user_id", "status");
CREATE INDEX "idx_announcements_academy_pub" ON "announcements"("academy_id", "published_at" DESC);
CREATE INDEX "idx_tickets_academy_status" ON "support_tickets"("academy_id", "status", "created_at" DESC);
CREATE UNIQUE INDEX "certificates_certificate_code_key" ON "certificates"("certificate_code");
CREATE UNIQUE INDEX "certificates_user_id_course_id_key" ON "certificates"("user_id", "course_id");
CREATE INDEX "idx_certificates_academy" ON "certificates"("academy_id", "issued_at" DESC);
CREATE INDEX "idx_audit_logs_academy_created" ON "admin_audit_logs"("academy_id", "created_at" DESC);

-- Foreign Keys
ALTER TABLE "users" ADD CONSTRAINT "users_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "teacher_profiles" ADD CONSTRAINT "teacher_profiles_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "courses" ADD CONSTRAINT "courses_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "batches" ADD CONSTRAINT "batches_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "batches" ADD CONSTRAINT "batches_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "batches" ADD CONSTRAINT "batches_teacher_id_fkey" FOREIGN KEY ("teacher_id") REFERENCES "teacher_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "course_subjects" ADD CONSTRAINT "course_subjects_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "course_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "class_sessions" ADD CONSTRAINT "class_sessions_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "class_sessions" ADD CONSTRAINT "class_sessions_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "orders" ADD CONSTRAINT "orders_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "orders" ADD CONSTRAINT "orders_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "study_materials" ADD CONSTRAINT "study_materials_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "study_materials" ADD CONSTRAINT "study_materials_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "study_materials" ADD CONSTRAINT "study_materials_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "class_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "assignment_submissions" ADD CONSTRAINT "assignment_submissions_assignment_id_fkey" FOREIGN KEY ("assignment_id") REFERENCES "assignments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "assignment_submissions" ADD CONSTRAINT "assignment_submissions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "assignment_submissions" ADD CONSTRAINT "assignment_submissions_graded_by_id_fkey" FOREIGN KEY ("graded_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "assessment_attempts" ADD CONSTRAINT "assessment_attempts_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "assessment_attempts" ADD CONSTRAINT "assessment_attempts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "fee_invoices" ADD CONSTRAINT "fee_invoices_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "fee_invoices" ADD CONSTRAINT "fee_invoices_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "fee_invoices" ADD CONSTRAINT "fee_invoices_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "fee_invoices" ADD CONSTRAINT "fee_invoices_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "fee_invoices" ADD CONSTRAINT "fee_invoices_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "announcements" ADD CONSTRAINT "announcements_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "announcements" ADD CONSTRAINT "announcements_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_replied_by_id_fkey" FOREIGN KEY ("replied_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "batches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "outbox_jobs" ADD CONSTRAINT "outbox_jobs_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "admin_audit_logs" ADD CONSTRAINT "admin_audit_logs_academy_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
