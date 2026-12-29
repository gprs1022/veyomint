-- List / strikethrough price for academy course cards (sale price remains price_minor).
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "compare_at_minor" INTEGER;