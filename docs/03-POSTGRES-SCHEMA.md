# 03 — PostgreSQL Database Schema & Indexing Design

All persistent application data lives in **PostgreSQL 16+**, managed via **Prisma** migrations (`prisma/migrations/`).

## 1. Schema Engineering Conventions

- **Extensions:** `pgcrypto` (UUID generation) and `citext` (case-insensitive unique emails so `User@Mail.com` and `user@mail.com` cannot create duplicate accounts).
- **Primary Keys:** `UUID` (`gen_random_uuid()`) to prevent IDOR enumeration on URLs and API responses.
- **Money:** Integer minor units (`price_minor`, `total_amount_minor` — e.g., paise for `INR`, cents for `USD`) with `CHECK (... >= 0)` and `currency CHAR(3)`. Never `FLOAT`.
- **Timestamps & Triggers:** `TIMESTAMPTZ` in UTC plus a database-level `set_updated_at()` trigger on all mutable tables so updates from migrations or raw SQL always bump `updated_at`.
- **Immutable Order Snapshots:** Orders snapshot `course_title_snapshot`, `unit_price_minor`, `discount_minor`, `tax_minor`, and `total_amount_minor` at checkout time so future price edits never distort historical receipts.
- **Sensitive Academy Data Isolation:** `course_community_links` and `class_sessions` live in separate tables queried only after enrollment verification.

---

## 2. Entity-Relationship Overview

```text
users ──┬──< sessions               (Revocable DB sessions)
        ├──< oauth_accounts         (Optional Google OAuth)
        ├──< verification_tokens    (Email verify / Password reset)
        ├──< enrollments >── courses ──┬──< course_modules ──< course_lessons
        │       ▲                      ├──< course_community_links (WhatsApp/Telegram)
        └──< orders ───────────────────┴──< class_sessions (Live + Recorded)
               │
               └──< payment_events (Webhook idempotency log)

Async & Audit:
  outbox_jobs (Transactional Outbox)  |  admin_audit_logs

CMS & Operations:
  site_settings | services | products | projects | blog_posts
  team_members  | faqs     | job_postings ──< job_applications | contact_inquiries
```

---

## 3. Core PostgreSQL DDL Specification

### A. Extensions, Shared Trigger & Enums
```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TYPE user_role AS ENUM ('STUDENT', 'ADMIN');
CREATE TYPE token_purpose AS ENUM ('EMAIL_VERIFY', 'PASSWORD_RESET');
CREATE TYPE publish_status AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
CREATE TYPE studio_type AS ENUM ('TECHNOLOGY', 'CREATIVE');
CREATE TYPE inquiry_status AS ENUM ('NEW', 'IN_REVIEW', 'REPLIED', 'ARCHIVED');
CREATE TYPE job_application_status AS ENUM ('SUBMITTED', 'SHORTLISTED', 'REJECTED', 'HIRED');
CREATE TYPE order_status AS ENUM ('PENDING', 'PAID', 'FAILED', 'EXPIRED', 'REFUNDED');
CREATE TYPE enrollment_status AS ENUM ('ACTIVE', 'REVOKED');
CREATE TYPE enrollment_source AS ENUM ('PAYMENT', 'ADMIN_GRANT');
CREATE TYPE session_platform AS ENUM ('ZOOM', 'GOOGLE_MEET', 'YOUTUBE_UNLISTED', 'CUSTOM');
CREATE TYPE session_status AS ENUM ('SCHEDULED', 'LIVE', 'COMPLETED', 'CANCELLED');
CREATE TYPE outbox_status AS ENUM ('PENDING', 'PROCESSING', 'DONE', 'DEAD');
```

### B. Auth, Sessions & Users
```sql
CREATE TABLE users (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name              TEXT NOT NULL,
  email             CITEXT NOT NULL UNIQUE,
  email_verified_at TIMESTAMPTZ,
  password_hash     TEXT,
  phone             TEXT,
  role              user_role NOT NULL DEFAULT 'STUDENT',
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  token_version     INT NOT NULL DEFAULT 1,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_users_role_active ON users(role, is_active);
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE sessions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash   TEXT NOT NULL UNIQUE, -- SHA-256 hex of opaque session cookie
  user_agent   TEXT,
  ip_address   INET,
  expires_at   TIMESTAMPTZ NOT NULL,
  revoked_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (expires_at > created_at)
);
CREATE INDEX idx_sessions_user_active ON sessions(user_id, expires_at) WHERE revoked_at IS NULL;

CREATE TABLE oauth_accounts (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider            TEXT NOT NULL, -- 'google'
  provider_account_id TEXT NOT NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (provider, provider_account_id)
);

CREATE TABLE verification_tokens (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose      token_purpose NOT NULL,
  token_hash   TEXT NOT NULL UNIQUE,
  expires_at   TIMESTAMPTZ NOT NULL,
  consumed_at  TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_verification_tokens_user ON verification_tokens(user_id, purpose);
```

### C. Website CMS Tables
```sql
CREATE TABLE site_settings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key             TEXT NOT NULL UNIQUE, -- 'brand' | 'contact' | 'academy_settings'
  value           JSONB NOT NULL,
  updated_by_id   UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (jsonb_typeof(value) = 'object')
);
CREATE TRIGGER trg_site_settings_updated_at BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE services (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              TEXT NOT NULL UNIQUE,
  studio            studio_type NOT NULL,
  title             TEXT NOT NULL,
  short_desc        TEXT NOT NULL,
  full_desc         TEXT NOT NULL,
  target_audience   TEXT NOT NULL,
  typical_problem   TEXT NOT NULL,
  deliverables      JSONB NOT NULL DEFAULT '[]',
  tools_and_tech    JSONB NOT NULL DEFAULT '[]',
  icon_name         TEXT NOT NULL,
  badge             TEXT,
  sort_order        INT NOT NULL DEFAULT 0,
  status            publish_status NOT NULL DEFAULT 'DRAFT',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (jsonb_typeof(deliverables) = 'array' AND jsonb_typeof(tools_and_tech) = 'array')
);
CREATE INDEX idx_services_studio_status ON services(studio, status, sort_order);
CREATE TRIGGER trg_services_updated_at BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE products (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              TEXT NOT NULL UNIQUE,
  name              TEXT NOT NULL,
  package_name      TEXT,
  tagline           TEXT NOT NULL,
  short_description TEXT NOT NULL,
  description       TEXT NOT NULL,
  category          TEXT NOT NULL, -- 'game' | 'utility' | 'tool' | 'creative'
  product_status    TEXT NOT NULL, -- 'live' | 'beta' | 'coming-soon'
  platforms         JSONB NOT NULL DEFAULT '[]',
  icon_url          TEXT NOT NULL,
  screenshots       JSONB NOT NULL DEFAULT '[]',
  feature_graphic   TEXT,
  play_store_url    TEXT,
  app_store_url     TEXT,
  web_app_url       TEXT,
  version           TEXT,
  features          JSONB NOT NULL DEFAULT '[]',
  privacy_policy    JSONB NOT NULL,
  faqs              JSONB NOT NULL DEFAULT '[]',
  support_email     TEXT NOT NULL,
  status            publish_status NOT NULL DEFAULT 'DRAFT',
  sort_order        INT NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    jsonb_typeof(platforms) = 'array'
    AND jsonb_typeof(screenshots) = 'array'
    AND jsonb_typeof(features) = 'array'
    AND jsonb_typeof(privacy_policy) = 'object'
    AND jsonb_typeof(faqs) = 'array'
  )
);
CREATE INDEX idx_products_status ON products(status, sort_order);
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE projects (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              TEXT NOT NULL UNIQUE,
  title             TEXT NOT NULL,
  category          TEXT NOT NULL, -- 'apps' | 'websites' | 'animation'
  studio            studio_type NOT NULL,
  attribution       TEXT NOT NULL,
  headline          TEXT NOT NULL,
  summary           TEXT NOT NULL,
  featured          BOOLEAN NOT NULL DEFAULT FALSE,
  platforms         JSONB NOT NULL DEFAULT '[]',
  technologies      JSONB NOT NULL DEFAULT '[]',
  year              TEXT NOT NULL,
  cover_image_url   TEXT NOT NULL,
  case_study        JSONB NOT NULL DEFAULT '{}',
  public_url        TEXT,
  demo_video_url    TEXT,
  status            publish_status NOT NULL DEFAULT 'DRAFT',
  sort_order        INT NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (jsonb_typeof(case_study) = 'object')
);
CREATE INDEX idx_projects_category_status ON projects(category, status, featured, sort_order);
CREATE TRIGGER trg_projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE blog_posts (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                 TEXT NOT NULL UNIQUE,
  title                TEXT NOT NULL,
  category             TEXT NOT NULL, -- 'article' | 'tutorial' | 'breakdown'
  tags                 JSONB NOT NULL DEFAULT '[]',
  excerpt              TEXT NOT NULL,
  content_markdown     TEXT NOT NULL,
  reading_time_minutes INT NOT NULL DEFAULT 3 CHECK (reading_time_minutes > 0),
  cover_image_url      TEXT,
  author_id            UUID REFERENCES users(id) ON DELETE SET NULL,
  status               publish_status NOT NULL DEFAULT 'DRAFT',
  published_at         TIMESTAMPTZ,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (jsonb_typeof(tags) = 'array')
);
CREATE INDEX idx_blog_posts_status_pub ON blog_posts(status, published_at DESC NULLS LAST);
CREATE TRIGGER trg_blog_posts_updated_at BEFORE UPDATE ON blog_posts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE team_members (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              TEXT NOT NULL UNIQUE,
  name              TEXT NOT NULL,
  role              TEXT NOT NULL,
  department        TEXT NOT NULL,
  bio               TEXT NOT NULL,
  avatar_url        TEXT,
  capabilities      JSONB NOT NULL DEFAULT '[]',
  social_links      JSONB NOT NULL DEFAULT '[]',
  sort_order        INT NOT NULL DEFAULT 0,
  status            publish_status NOT NULL DEFAULT 'PUBLISHED',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TRIGGER trg_team_members_updated_at BEFORE UPDATE ON team_members
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE job_postings (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              TEXT NOT NULL UNIQUE,
  title             TEXT NOT NULL,
  department        TEXT NOT NULL,
  location_type     TEXT NOT NULL, -- 'Remote' | 'Hybrid' | 'On-site'
  employment_type   TEXT NOT NULL, -- 'Full-time' | 'Contract' | 'Internship'
  description_md    TEXT NOT NULL,
  status            publish_status NOT NULL DEFAULT 'DRAFT',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TRIGGER trg_job_postings_updated_at BEFORE UPDATE ON job_postings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE job_applications (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id            UUID NOT NULL REFERENCES job_postings(id) ON DELETE CASCADE,
  applicant_name    TEXT NOT NULL,
  applicant_email   CITEXT NOT NULL,
  portfolio_url     TEXT NOT NULL,
  message           TEXT,
  status            job_application_status NOT NULL DEFAULT 'SUBMITTED',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (job_id, applicant_email)
);
CREATE TRIGGER trg_job_applications_updated_at BEFORE UPDATE ON job_applications
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE faqs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scope             TEXT NOT NULL DEFAULT 'general', -- 'general' | 'academy' | 'studio'
  question          TEXT NOT NULL,
  answer            TEXT NOT NULL,
  sort_order        INT NOT NULL DEFAULT 0,
  status            publish_status NOT NULL DEFAULT 'PUBLISHED',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TRIGGER trg_faqs_updated_at BEFORE UPDATE ON faqs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE contact_inquiries (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name              TEXT NOT NULL,
  email             CITEXT NOT NULL,
  phone             TEXT,
  inquiry_type      TEXT NOT NULL,
  budget_tier       TEXT,
  message           TEXT NOT NULL,
  metadata          JSONB NOT NULL DEFAULT '{}', -- e.g. { studio, serviceSlug, productSlug, sourcePath }
  status            inquiry_status NOT NULL DEFAULT 'NEW',
  admin_notes       TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (jsonb_typeof(metadata) = 'object')
);
CREATE INDEX idx_inquiries_status_created ON contact_inquiries(status, created_at DESC, id DESC);
CREATE TRIGGER trg_contact_inquiries_updated_at BEFORE UPDATE ON contact_inquiries
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

### D. Veyomint Academy, Billing & Outbox Tables
```sql
CREATE SEQUENCE order_receipt_seq START 1001;

CREATE TABLE courses (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug               TEXT NOT NULL UNIQUE,
  title              TEXT NOT NULL,
  subtitle           TEXT NOT NULL,
  description_md     TEXT NOT NULL,
  category           TEXT NOT NULL DEFAULT 'animation',
  level              TEXT NOT NULL DEFAULT 'Beginner to Intermediate',
  thumbnail_url      TEXT NOT NULL,
  preview_video_url  TEXT,
  price_minor        INT NOT NULL CHECK (price_minor >= 0),
  currency           CHAR(3) NOT NULL DEFAULT 'INR',
  duration_label     TEXT NOT NULL,
  schedule_summary   TEXT NOT NULL,
  instructor_name    TEXT NOT NULL,
  is_enrollment_open BOOLEAN NOT NULL DEFAULT TRUE,
  max_seats          INT CHECK (max_seats IS NULL OR max_seats > 0),
  status             publish_status NOT NULL DEFAULT 'DRAFT',
  sort_order         INT NOT NULL DEFAULT 0,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_courses_status_order ON courses(status, sort_order);
CREATE TRIGGER trg_courses_updated_at BEFORE UPDATE ON courses
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE course_modules (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id         UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  sort_order        INT NOT NULL DEFAULT 0
);
CREATE INDEX idx_modules_course ON course_modules(course_id, sort_order);

CREATE TABLE course_lessons (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id         UUID NOT NULL REFERENCES course_modules(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  summary           TEXT,
  duration_minutes  INT CHECK (duration_minutes IS NULL OR duration_minutes > 0),
  is_free_preview   BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order        INT NOT NULL DEFAULT 0
);
CREATE INDEX idx_lessons_module ON course_lessons(module_id, sort_order);

-- Gated per-course community invites (NEVER selected in public queries)
CREATE TABLE course_community_links (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id           UUID NOT NULL UNIQUE REFERENCES courses(id) ON DELETE CASCADE,
  whatsapp_invite_url TEXT,
  telegram_invite_url TEXT,
  community_notes     TEXT,
  rotated_at          TIMESTAMPTZ,
  rotated_by_id       UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TRIGGER trg_course_community_links_updated_at BEFORE UPDATE ON course_community_links
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Regular classes (live meetings + post-class recordings)
CREATE TABLE class_sessions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id         UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  description       TEXT,
  starts_at         TIMESTAMPTZ NOT NULL,
  duration_minutes  INT NOT NULL DEFAULT 60 CHECK (duration_minutes > 0),
  platform          session_platform NOT NULL DEFAULT 'GOOGLE_MEET',
  meeting_url       TEXT, -- Gated to ACTIVE enrolled students
  passcode          TEXT, -- Optional meeting passcode (gated)
  recording_url     TEXT, -- Post-class replay URL (gated)
  resources_url     TEXT, -- Project files / Blender / AE assets (gated)
  is_published      BOOLEAN NOT NULL DEFAULT TRUE,
  status            session_status NOT NULL DEFAULT 'SCHEDULED',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_class_sessions_course_start ON class_sessions(course_id, is_published, starts_at ASC);
CREATE TRIGGER trg_class_sessions_updated_at BEFORE UPDATE ON class_sessions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE orders (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_number        TEXT NOT NULL UNIQUE DEFAULT ('VEY-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(nextval('order_receipt_seq')::TEXT, 5, '0')),
  idempotency_key       TEXT NOT NULL UNIQUE,
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  course_id             UUID NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
  course_title_snapshot TEXT NOT NULL,
  provider              TEXT NOT NULL, -- 'razorpay' | 'stripe'
  provider_order_id     TEXT UNIQUE,
  provider_payment_id   TEXT,
  unit_price_minor      INT NOT NULL CHECK (unit_price_minor >= 0),
  discount_minor        INT NOT NULL DEFAULT 0 CHECK (discount_minor >= 0),
  tax_minor             INT NOT NULL DEFAULT 0 CHECK (tax_minor >= 0),
  total_amount_minor    INT NOT NULL CHECK (total_amount_minor >= 0),
  currency              CHAR(3) NOT NULL DEFAULT 'INR',
  status                order_status NOT NULL DEFAULT 'PENDING',
  failure_reason        TEXT,
  expires_at            TIMESTAMPTZ NOT NULL,
  paid_at               TIMESTAMPTZ,
  refunded_at           TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (total_amount_minor = unit_price_minor - discount_minor + tax_minor)
);
CREATE UNIQUE INDEX uq_orders_provider_payment
  ON orders(provider, provider_payment_id) WHERE provider_payment_id IS NOT NULL;
CREATE INDEX idx_orders_user_status ON orders(user_id, status, created_at DESC);
CREATE INDEX idx_orders_pending_expiry ON orders(expires_at) WHERE status = 'PENDING';
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE payment_events (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id          UUID REFERENCES orders(id) ON DELETE SET NULL,
  provider          TEXT NOT NULL,
  provider_event_id TEXT NOT NULL UNIQUE, -- Enforces webhook idempotency
  event_type        TEXT NOT NULL,
  payload           JSONB NOT NULL,
  processed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_payment_events_order ON payment_events(order_id);

CREATE TABLE enrollments (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id      UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  order_id       UUID REFERENCES orders(id) ON DELETE SET NULL,
  source         enrollment_source NOT NULL DEFAULT 'PAYMENT',
  granted_by_id  UUID REFERENCES users(id) ON DELETE SET NULL,
  status         enrollment_status NOT NULL DEFAULT 'ACTIVE',
  revoked_reason TEXT,
  enrolled_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at     TIMESTAMPTZ,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, course_id)
);
CREATE INDEX idx_enrollments_user_status ON enrollments(user_id, status);
CREATE INDEX idx_enrollments_course_active ON enrollments(course_id) WHERE status = 'ACTIVE';
CREATE TRIGGER trg_enrollments_updated_at BEFORE UPDATE ON enrollments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Transactional Outbox for reliable async email/notification delivery
CREATE TABLE outbox_jobs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type     TEXT NOT NULL, -- 'SEND_ENROLLMENT_EMAIL' | 'SEND_INQUIRY_ALERT' | 'SEND_PASSWORD_RESET'
  payload      JSONB NOT NULL,
  status       outbox_status NOT NULL DEFAULT 'PENDING',
  attempts     INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 5,
  next_run_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_error   TEXT,
  processed_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_outbox_poll ON outbox_jobs(status, next_run_at) WHERE status = 'PENDING';

CREATE TABLE admin_audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id    UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  action      TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id   TEXT NOT NULL,
  metadata    JSONB NOT NULL DEFAULT '{}',
  ip_address  INET,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_audit_logs_created ON admin_audit_logs(created_at DESC, id DESC);
```

---

## 4. Prisma & Migration Discipline

1. Maintain `DATABASE_URL` (pooled PgBouncer) and `DIRECT_URL` (direct Postgres connection for migrations).
2. Always generate explicit migration SQL with `prisma migrate dev --name <change>` and deploy via `prisma migrate deploy`.
3. Never use `prisma db push` in production.
4. Keep `prisma/seed.ts` idempotent via `upsert` on unique keys (`slug`, `email`, `key`).
