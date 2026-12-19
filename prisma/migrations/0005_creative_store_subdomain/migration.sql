-- CreateEnum
CREATE TYPE "StoreAssetCategory" AS ENUM ('CHARACTER_RIG', 'PSD_BACKGROUND', 'HORROR_BG', 'ANIMATION_ASSET', 'INTRO_SCENE', 'BUNDLE');

-- CreateEnum
CREATE TYPE "StoreDiscountType" AS ENUM ('PERCENT', 'FIXED_MINOR');

-- CreateEnum
CREATE TYPE "StoreOrderStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'REFUNDED', 'CANCELLED');

-- CreateTable
CREATE TABLE "store_assets" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" "StoreAssetCategory" NOT NULL,
    "short_desc" TEXT NOT NULL,
    "description_md" TEXT NOT NULL,
    "price_minor" INTEGER NOT NULL,
    "compare_at_minor" INTEGER,
    "currency" CHAR(3) NOT NULL DEFAULT 'INR',
    "format_label" TEXT NOT NULL,
    "quality_label" TEXT NOT NULL DEFAULT '4K HD (3840x2160)',
    "file_size_label" TEXT NOT NULL DEFAULT '',
    "item_count_label" TEXT NOT NULL DEFAULT '',
    "thumbnail_url" TEXT NOT NULL,
    "preview_gif_url" TEXT,
    "gallery_json" JSONB NOT NULL DEFAULT '[]',
    "download_url_or_key" TEXT,
    "max_downloads" INTEGER NOT NULL DEFAULT 5,
    "badge_text" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "rating_avg" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "review_count" INTEGER NOT NULL DEFAULT 0,
    "status" "publish_status" NOT NULL DEFAULT 'DRAFT',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "store_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_coupons" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "discount_type" "StoreDiscountType" NOT NULL,
    "discount_value" INTEGER NOT NULL,
    "min_order_minor" INTEGER NOT NULL DEFAULT 0,
    "max_uses" INTEGER,
    "used_count" INTEGER NOT NULL DEFAULT 0,
    "expires_at" TIMESTAMPTZ,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "store_coupons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_orders" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "order_number" TEXT NOT NULL,
    "idempotency_key" TEXT NOT NULL,
    "user_id" UUID,
    "buyer_first_name" TEXT NOT NULL,
    "buyer_last_name" TEXT NOT NULL DEFAULT '',
    "buyer_email" TEXT NOT NULL,
    "buyer_phone" TEXT NOT NULL,
    "buyer_state" TEXT NOT NULL DEFAULT '',
    "order_notes" TEXT,
    "coupon_id" UUID,
    "coupon_code" TEXT,
    "subtotal_minor" INTEGER NOT NULL,
    "discount_minor" INTEGER NOT NULL DEFAULT 0,
    "total_amount_minor" INTEGER NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'INR',
    "provider_order_id" TEXT,
    "provider_payment_id" TEXT,
    "status" "StoreOrderStatus" NOT NULL DEFAULT 'PENDING',
    "failure_reason" TEXT,
    "paid_at" TIMESTAMPTZ,
    "refunded_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "store_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_order_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "order_id" UUID NOT NULL,
    "asset_id" UUID NOT NULL,
    "title_snapshot" TEXT NOT NULL,
    "sku_snapshot" TEXT NOT NULL,
    "unit_price_minor" INTEGER NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'INR',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "store_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asset_licenses" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "license_code" TEXT NOT NULL,
    "asset_id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "buyer_name" TEXT NOT NULL,
    "buyer_email" TEXT NOT NULL,
    "download_count" INTEGER NOT NULL DEFAULT 0,
    "max_downloads" INTEGER NOT NULL DEFAULT 5,
    "is_revoked" BOOLEAN NOT NULL DEFAULT false,
    "issued_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "asset_licenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_reviews" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "asset_id" UUID NOT NULL,
    "reviewer_name" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT NOT NULL,
    "verified" BOOLEAN NOT NULL DEFAULT true,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "store_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "voice_artists" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "languages_json" JSONB NOT NULL DEFAULT '[]',
    "styles_json" JSONB NOT NULL DEFAULT '[]',
    "rate_per_min_minor" INTEGER NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'INR',
    "avatar_url" TEXT,
    "sample_audio_url" TEXT,
    "good_for" TEXT NOT NULL DEFAULT '',
    "rating_avg" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "review_count" INTEGER NOT NULL DEFAULT 0,
    "whatsapp_note" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "voice_artists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "script_writers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "rate_per_script_minor" INTEGER NOT NULL,
    "word_count_label" TEXT NOT NULL DEFAULT '4000 Words',
    "summary" TEXT NOT NULL,
    "avatar_url" TEXT,
    "highlights_json" JSONB NOT NULL DEFAULT '[]',
    "sample_pages_json" JSONB NOT NULL DEFAULT '[]',
    "coupon_tag" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "script_writers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "store_assets_slug_key" ON "store_assets"("slug");
CREATE UNIQUE INDEX "store_assets_sku_key" ON "store_assets"("sku");
CREATE INDEX "idx_store_assets_catalog" ON "store_assets"("status", "category", "sort_order");
CREATE INDEX "idx_store_assets_featured" ON "store_assets"("status", "featured");

-- CreateIndex
CREATE UNIQUE INDEX "store_coupons_code_key" ON "store_coupons"("code");
CREATE INDEX "idx_store_coupons_active" ON "store_coupons"("is_active", "code");

-- CreateIndex
CREATE UNIQUE INDEX "store_orders_order_number_key" ON "store_orders"("order_number");
CREATE UNIQUE INDEX "store_orders_idempotency_key_key" ON "store_orders"("idempotency_key");
CREATE UNIQUE INDEX "store_orders_provider_order_id_key" ON "store_orders"("provider_order_id");
CREATE INDEX "idx_store_orders_email" ON "store_orders"("buyer_email", "status");
CREATE INDEX "idx_store_orders_user" ON "store_orders"("user_id", "status");
CREATE INDEX "idx_store_orders_status" ON "store_orders"("status", "created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_store_order_items_order" ON "store_order_items"("order_id");
CREATE INDEX "idx_store_order_items_asset" ON "store_order_items"("asset_id");

-- CreateIndex
CREATE UNIQUE INDEX "asset_licenses_license_code_key" ON "asset_licenses"("license_code");
CREATE INDEX "idx_asset_licenses_email" ON "asset_licenses"("buyer_email");
CREATE INDEX "idx_asset_licenses_order" ON "asset_licenses"("order_id");

-- CreateIndex
CREATE INDEX "idx_store_reviews_asset" ON "store_reviews"("asset_id", "is_published");

-- CreateIndex
CREATE UNIQUE INDEX "voice_artists_slug_key" ON "voice_artists"("slug");
CREATE INDEX "idx_voice_artists_active" ON "voice_artists"("is_active", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "script_writers_slug_key" ON "script_writers"("slug");
CREATE INDEX "idx_script_writers_active" ON "script_writers"("is_active", "sort_order");

-- AddForeignKey
ALTER TABLE "store_orders" ADD CONSTRAINT "store_orders_coupon_id_fkey" FOREIGN KEY ("coupon_id") REFERENCES "store_coupons"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_order_items" ADD CONSTRAINT "store_order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "store_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_order_items" ADD CONSTRAINT "store_order_items_asset_id_fkey" FOREIGN KEY ("asset_id") REFERENCES "store_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asset_licenses" ADD CONSTRAINT "asset_licenses_asset_id_fkey" FOREIGN KEY ("asset_id") REFERENCES "store_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asset_licenses" ADD CONSTRAINT "asset_licenses_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "store_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_reviews" ADD CONSTRAINT "store_reviews_asset_id_fkey" FOREIGN KEY ("asset_id") REFERENCES "store_assets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
