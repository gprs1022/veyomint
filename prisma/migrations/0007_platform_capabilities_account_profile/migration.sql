-- CreateEnum
CREATE TYPE "platform_capability" AS ENUM ('BUYER', 'STUDENT', 'SELLER', 'SCRIPT_WRITER', 'VOICE_ARTIST', 'CLIENT');

-- CreateEnum
CREATE TYPE "capability_status" AS ENUM ('ACTIVE', 'PENDING', 'REJECTED', 'REVOKED');

-- CreateEnum
CREATE TYPE "role_application_status" AS ENUM ('SUBMITTED', 'APPROVED', 'REJECTED');

-- AlterTable users
ALTER TABLE "users" ADD COLUMN "username" TEXT,
ADD COLUMN "avatar_url" TEXT,
ADD COLUMN "bio" TEXT,
ADD COLUMN "country" TEXT,
ADD COLUMN "company_name" TEXT,
ADD COLUMN "social_links_json" JSONB NOT NULL DEFAULT '{}';

CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- AlterTable contact_inquiries
ALTER TABLE "contact_inquiries" ADD COLUMN "user_id" UUID;

CREATE INDEX "idx_inquiries_user_created" ON "contact_inquiries"("user_id", "created_at" DESC);

ALTER TABLE "contact_inquiries" ADD CONSTRAINT "contact_inquiries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable user_capabilities
CREATE TABLE "user_capabilities" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "capability" "platform_capability" NOT NULL,
    "status" "capability_status" NOT NULL DEFAULT 'ACTIVE',
    "activated_at" TIMESTAMPTZ,
    "rejection_reason" TEXT,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "user_capabilities_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "uq_user_capabilities_user_capability" ON "user_capabilities"("user_id", "capability");
CREATE INDEX "idx_user_capabilities_user_status" ON "user_capabilities"("user_id", "status");

ALTER TABLE "user_capabilities" ADD CONSTRAINT "user_capabilities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable role_applications
CREATE TABLE "role_applications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "capability" "platform_capability" NOT NULL,
    "status" "role_application_status" NOT NULL DEFAULT 'SUBMITTED',
    "payload" JSONB NOT NULL DEFAULT '{}',
    "contact_inquiry_id" UUID,
    "reviewed_at" TIMESTAMPTZ,
    "reviewed_by_user_id" UUID,
    "rejection_reason" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "role_applications_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "idx_role_applications_user_cap_status" ON "role_applications"("user_id", "capability", "status");

ALTER TABLE "role_applications" ADD CONSTRAINT "role_applications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "role_applications" ADD CONSTRAINT "role_applications_contact_inquiry_id_fkey" FOREIGN KEY ("contact_inquiry_id") REFERENCES "contact_inquiries"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "role_applications" ADD CONSTRAINT "role_applications_reviewed_by_user_id_fkey" FOREIGN KEY ("reviewed_by_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterTable voice_artists / script_writers
ALTER TABLE "voice_artists" ADD COLUMN "user_id" UUID;
CREATE UNIQUE INDEX "voice_artists_user_id_key" ON "voice_artists"("user_id");
ALTER TABLE "voice_artists" ADD CONSTRAINT "voice_artists_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "script_writers" ADD COLUMN "user_id" UUID;
CREATE UNIQUE INDEX "script_writers_user_id_key" ON "script_writers"("user_id");
ALTER TABLE "script_writers" ADD CONSTRAINT "script_writers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Backfill capabilities from customer_role
INSERT INTO "user_capabilities" ("user_id", "capability", "status", "activated_at", "updated_at")
SELECT u.id, 'BUYER'::"platform_capability", 'ACTIVE'::"capability_status", NOW(), NOW()
FROM "users" u
ON CONFLICT ("user_id", "capability") DO NOTHING;

INSERT INTO "user_capabilities" ("user_id", "capability", "status", "activated_at", "updated_at")
SELECT u.id, 'STUDENT'::"platform_capability", 'ACTIVE'::"capability_status", NOW(), NOW()
FROM "users" u
WHERE u.customer_role IN ('STUDENT', 'BOTH')
ON CONFLICT ("user_id", "capability") DO NOTHING;