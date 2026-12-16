-- AlterTable
ALTER TABLE "blog_posts" ADD COLUMN IF NOT EXISTS "canonical_url" TEXT,
ADD COLUMN IF NOT EXISTS "focus_keyword" TEXT,
ADD COLUMN IF NOT EXISTS "meta_description" TEXT,
ADD COLUMN IF NOT EXISTS "no_index" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "og_image_url" TEXT,
ADD COLUMN IF NOT EXISTS "seo_title" TEXT;

-- AlterTable
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "canonical_url" TEXT,
ADD COLUMN IF NOT EXISTS "focus_keyword" TEXT,
ADD COLUMN IF NOT EXISTS "meta_description" TEXT,
ADD COLUMN IF NOT EXISTS "no_index" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "og_image_url" TEXT,
ADD COLUMN IF NOT EXISTS "seo_title" TEXT;

-- AlterTable
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "canonical_url" TEXT,
ADD COLUMN IF NOT EXISTS "focus_keyword" TEXT,
ADD COLUMN IF NOT EXISTS "meta_description" TEXT,
ADD COLUMN IF NOT EXISTS "no_index" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "og_image_url" TEXT,
ADD COLUMN IF NOT EXISTS "seo_title" TEXT;

-- AlterTable
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "canonical_url" TEXT,
ADD COLUMN IF NOT EXISTS "focus_keyword" TEXT,
ADD COLUMN IF NOT EXISTS "meta_description" TEXT,
ADD COLUMN IF NOT EXISTS "no_index" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "og_image_url" TEXT,
ADD COLUMN IF NOT EXISTS "seo_title" TEXT;

-- AlterTable
ALTER TABLE "services" ADD COLUMN IF NOT EXISTS "canonical_url" TEXT,
ADD COLUMN IF NOT EXISTS "focus_keyword" TEXT,
ADD COLUMN IF NOT EXISTS "meta_description" TEXT,
ADD COLUMN IF NOT EXISTS "no_index" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "og_image_url" TEXT,
ADD COLUMN IF NOT EXISTS "seo_title" TEXT;

-- AlterTable
ALTER TABLE "team_members" ADD COLUMN IF NOT EXISTS "canonical_url" TEXT,
ADD COLUMN IF NOT EXISTS "focus_keyword" TEXT,
ADD COLUMN IF NOT EXISTS "meta_description" TEXT,
ADD COLUMN IF NOT EXISTS "no_index" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "og_image_url" TEXT,
ADD COLUMN IF NOT EXISTS "seo_title" TEXT;

-- CreateTable
CREATE TABLE IF NOT EXISTS "location_pages" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "seo_title" TEXT NOT NULL,
    "meta_description" TEXT NOT NULL,
    "h1" TEXT NOT NULL,
    "hero_summary" TEXT NOT NULL,
    "body_markdown" TEXT NOT NULL,
    "service_slugs" JSONB NOT NULL DEFAULT '[]',
    "faqs_json" JSONB NOT NULL DEFAULT '[]',
    "canonical_url" TEXT,
    "og_image_url" TEXT,
    "focus_keyword" TEXT,
    "no_index" BOOLEAN NOT NULL DEFAULT false,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "location_pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "redirect_rules" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "from_path" TEXT NOT NULL,
    "to_path" TEXT NOT NULL,
    "status_code" INTEGER NOT NULL DEFAULT 308,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "redirect_rules_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "location_pages_slug_key" ON "location_pages"("slug");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_location_pages_published" ON "location_pages"("is_published", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "redirect_rules_from_path_key" ON "redirect_rules"("from_path");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_redirect_rules_active" ON "redirect_rules"("is_active", "from_path");
