CREATE TYPE "creator_application_role" AS ENUM ('VOICE_ARTIST', 'SCRIPT_WRITER');
CREATE TYPE "creator_application_status" AS ENUM ('PENDING', 'PUBLISHED', 'REJECTED');

CREATE TABLE "creator_applications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "role_type" "creator_application_role" NOT NULL,
    "status" "creator_application_status" NOT NULL DEFAULT 'PENDING',
    "name" TEXT NOT NULL,
    "email" CITEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "languages" TEXT NOT NULL,
    "styles_or_genres" TEXT NOT NULL,
    "expected_rate" TEXT NOT NULL,
    "rate_minor" INTEGER,
    "sample_url" TEXT NOT NULL,
    "portfolio_url" TEXT,
    "bio" TEXT NOT NULL,
    "avatar_media_slug" TEXT NOT NULL,
    "user_id" UUID,
    "voice_artist_id" UUID,
    "script_writer_id" UUID,
    "reviewed_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "creator_applications_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "idx_creator_applications_status_created" ON "creator_applications"("status", "created_at" DESC);

ALTER TABLE "creator_applications" ADD CONSTRAINT "creator_applications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "creator_applications" ADD CONSTRAINT "creator_applications_voice_artist_id_fkey" FOREIGN KEY ("voice_artist_id") REFERENCES "voice_artists"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "creator_applications" ADD CONSTRAINT "creator_applications_script_writer_id_fkey" FOREIGN KEY ("script_writer_id") REFERENCES "script_writers"("id") ON DELETE SET NULL ON UPDATE CASCADE;