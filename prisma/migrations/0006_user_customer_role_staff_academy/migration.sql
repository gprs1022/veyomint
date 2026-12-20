-- Veyomint-Final §11 Phase A: USER role, customer_role, staff_academy_id

CREATE TYPE "customer_role" AS ENUM ('BUYER', 'STUDENT', 'BOTH');

ALTER TABLE "users"
  ADD COLUMN "customer_role" "customer_role",
  ADD COLUMN "staff_academy_id" UUID;

CREATE TYPE "user_role_v3" AS ENUM ('USER', 'ACADEMY_ADMIN', 'SUPER_ADMIN');

ALTER TABLE "users"
  ALTER COLUMN "role" DROP DEFAULT;

ALTER TABLE "announcements"
  ALTER COLUMN "target_role" TYPE "user_role_v3"
  USING (
    CASE "target_role"::text
      WHEN 'STUDENT' THEN 'USER'::"user_role_v3"
      ELSE "target_role"::text::"user_role_v3"
    END
  );

ALTER TABLE "users"
  ALTER COLUMN "role" TYPE "user_role_v3"
  USING (
    CASE "role"::text
      WHEN 'STUDENT' THEN 'USER'::"user_role_v3"
      ELSE "role"::text::"user_role_v3"
    END
  );

DROP TYPE "user_role";
ALTER TYPE "user_role_v3" RENAME TO "user_role";

ALTER TABLE "users"
  ALTER COLUMN "role" SET DEFAULT 'USER'::"user_role";

UPDATE "users"
SET "staff_academy_id" = "academy_id"
WHERE "role" = 'ACADEMY_ADMIN'::"user_role" AND "academy_id" IS NOT NULL;

-- Backfill customer_role from store + academy access
WITH access AS (
  SELECT
    u.id AS user_id,
    EXISTS (
      SELECT 1
      FROM "store_orders" o
      WHERE o.user_id = u.id AND o.status = 'PAID'
    ) AS has_store,
    EXISTS (
      SELECT 1
      FROM "enrollments" e
      INNER JOIN "academies" a ON a.id = e.academy_id
      WHERE e.user_id = u.id
        AND e.status = 'ACTIVE'
        AND a.status = 'ACTIVE'
    ) AS has_academy
  FROM "users" u
  WHERE u.role = 'USER'::"user_role"
)
UPDATE "users" u
SET "customer_role" = CASE
  WHEN a.has_store AND a.has_academy THEN 'BOTH'::"customer_role"
  WHEN a.has_store THEN 'BUYER'::"customer_role"
  WHEN a.has_academy THEN 'STUDENT'::"customer_role"
  ELSE NULL
END
FROM access a
WHERE u.id = a.user_id;

ALTER TABLE "users"
  ADD CONSTRAINT "users_staff_academy_id_fkey"
  FOREIGN KEY ("staff_academy_id") REFERENCES "academies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "idx_users_staff_academy_role" ON "users"("staff_academy_id", "role");