# 06 — Final Implementation Plan & Verification Gates (`veyomint.com`)

This is the authoritative, execution-ready build plan uniting all engineering and design specs (`docs/01`–`07`). Build `d:\veyomint` in strict sequential phases—never start the next phase until the current phase passes its verification gate.

> **Accounts & access (next build):** [Veyomint-Final.md](./Veyomint-Final.md) defines the target product. Detailed phase **A–F** deliverables, gates, and PR order live in **[12-VEYOMINT-FINAL-EXECUTION-PLAN.md](./12-VEYOMINT-FINAL-EXECUTION-PLAN.md)**. Phases **0–5** below are the original platform build (already completed).

---

## 0. Target Package Stack & Tooling

- **Core:** `next` (App Router, latest LTS), `react`, `react-dom`, `typescript` (`strict: true`)
- **Database & ORM:** `prisma`, `@prisma/client`, PostgreSQL 16+ (`pgcrypto`, `citext`)
- **Validation & Security:** `zod`, `@node-rs/argon2` (or `bcryptjs`), `pino`
- **Styling & UI:** `tailwindcss`, `@tailwindcss/typography`, `lucide-react`, `next/font/google` (`Outfit`, `Inter`, `JetBrains_Mono`)
- **Payments & Email:** `razorpay` (primary INR checkout + HMAC webhooks; `PaymentProvider` interface ready for `stripe`), `resend`
- **Testing & Quality:** `vitest`, `@testing-library/react`, `@playwright/test`, `eslint` / `oxlint`

---

## 1. Phase-by-Phase Execution Plan

### Phase 0 — Next.js Foundation, Asset Migration & PostgreSQL Setup
**Deliverables:**
1. Scaffold Next.js App Router + TypeScript + Tailwind CSS in `d:\veyomint`.
2. Migrate verified static assets from `D:\gprstech\public\` into `d:\veyomint\public\`:
   - `logo.png`, `banner.png`, `favicon.png`, `og-image.png`, `google-play-badge.svg`
   - `app-ads.txt` (critical for Google AdMob verification on live Android apps)
   - `products/{balloon-kingdom,block-puzzle,kagazgo,road-rush}/*`
3. Configure `next.config.ts`:
   - Security headers (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`)
   - Permanent `301` legacy redirects (`/about/company -> /about`, `/about/team -> /team`, `/technologies -> /services/technology`, `/insights/:slug* -> /blog/:slug*`, `/kagazgo-privacy.html -> /products/kagazgo/privacy`)
4. Build `src/lib/env.ts` (Zod env validation), `src/lib/logger.ts` (`pino` with PII/secret redaction), `.env.example`, and `src/lib/db.ts` (Prisma singleton + `DATABASE_URL` pooled / `DIRECT_URL` direct).
5. Author `prisma/schema.prisma` + custom SQL migration additions (`pgcrypto`, `citext`, `set_updated_at()`, `order_receipt_seq`, partial unique `(provider, provider_payment_id)`, `CHECK` constraints) matching `docs/03-POSTGRES-SCHEMA.md`.
6. Write idempotent `prisma/seed.ts` from `docs/05-CLEAN-SEED-DATA.md` (including initial `ADMIN` user, site settings, services, 4 products, 6 projects, and 2 starter Academy animation courses).
7. Implement `GET /api/health/live` and `GET /api/health/ready` (`SELECT 1` with 2s timeout).

**Verification Gate 0:**
- `prisma migrate dev` and `prisma db seed` succeed cleanly twice in a row (idempotency check).
- Database triggers automatically update `updated_at` on `UPDATE`.
- `GET /api/health/ready` returns `200 OK`; `tsc --noEmit`, `lint`, and `next build` pass with zero errors.

---

### Phase 1 — Auth, Revocable DB Sessions, RBAC & Accessible Header Shell
**Deliverables:**
1. Implement DB-backed session engine (`src/lib/auth/`):
   - Opaque random cookie (`veyomint_session`, `HttpOnly`, `Secure`, `SameSite=Lax`) hashed via `SHA-256` into `sessions.token_hash`.
   - `POST /api/auth/register` (forces `STUDENT`, normalizes `CITEXT` email, hashes password with `argon2id`, creates session + enqueues email verification token).
   - `POST /api/auth/login` (constant-time verify, rejects `is_active = false`, validates `callbackUrl` against `/^\/(?!\/)/`).
   - `POST /api/auth/logout`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` (atomic password update + revokes all `sessions` + bumps `token_version`).
   - Guards in `src/lib/auth/guards.ts`: `requireUser()`, `requireAdmin()`, `requireEnrolledStudent(courseId)`.
   - Sliding-window rate limiter (`src/lib/rate-limit.ts`) on `/api/auth/*`.
2. Build centralized design tokens (`src/app/globals.css`) & fonts matching `docs/07-PRODUCT-DESIGN-AND-UI-SYSTEM.md` (WCAG AA contrast verified).
3. Build `SiteHeader` (RSC wrapper) + `HeaderNav` (`'use client'` leaf):
   - 7 marketing items: `Home`, `Studios`, `Products`, `Portfolio`, `Company`, single `Academy` link (subtle mint accent, no dropdown), `Start a Project` CTA.
   - Compact utility slot (`Sign In` / `My Courses` / `Admin` + `Sign Out`) without crowding marketing nav.
   - Accessible mobile drawer with separate parent link vs `44×44px` expand buttons, focus trap, and `Escape` close.
4. Build `SiteFooter` (dynamic verified links, Play Store legal links, Academy link).

**Verification Gate 1:**
- Vitest tests verify: `requireAdmin()` rejects `STUDENT` (`403`) and unauthenticated (`401`); open-redirect attempts (`//evil.com`, `https://evil.com`) are rejected; password reset revokes prior session tokens.
- Responsive check confirms zero horizontal overflow at `360px`, `768px`, and `1440px`.

---

### Phase 2 — Public Website, PostgreSQL CMS & Outbox Worker
**Deliverables:**
1. Build domain repositories & cached queries (`src/modules/cms/*.repo.ts`) with `unstable_cache` tags (`cms:home`, `cms:services`, `cms:products`, `cms:projects`, `cms:blog`, `cms:team`, `cms:careers`, `cms:faqs`, `cms:settings`) and bounded pagination (`limit <= 100`).
2. Build all public SSR/ISR pages + `loading.tsx` + `error.tsx` + `not-found.tsx` matching `docs/01` and `docs/07`:
   - **Home:** `/`
   - **Studios:** `/services`, `/services/technology`, `/services/creative`, `/services/[slug]`
   - **Products:** `/products`, `/products/[slug]`, `/products/[slug]/privacy` (printable Play Store compliance page), `/products/[slug]/support` (FAQs + product-tagged support form)
   - **Portfolio:** `/portfolio`, `/portfolio/apps`, `/portfolio/websites`, `/portfolio/animation`, `/portfolio/[slug]`
   - **Company:** `/about`, `/team`, `/blog`, `/blog/[slug]` (sanitized Markdown + TOC + `Article` JSON-LD), `/careers`, `/careers/[slug]`, `/faqs`
   - **Start a Project:** `/contact` (prefills `?studio=&service=&inquiryType=`, honeypot + rate limit, persists to `contact_inquiries` + `outbox_jobs`)
3. Implement `POST /api/inquiries` and `POST /api/careers/[slug]/apply`.
4. Implement Outbox email worker (`POST /api/internal/outbox/process` protected by `CRON_SECRET` timing-safe check using `FOR UPDATE SKIP LOCKED` + Resend/SMTP adapter).

**Verification Gate 2:**
- Zero hardcoded content arrays in UI/components; all pages read from PostgreSQL.
- `Balloon Kingdom` and `KagazGo` `/products/[slug]/privacy` and `/support` URLs render accurately and pass print/mobile checks.
- Inquiry submission creates a `contact_inquiries` row and an `outbox_jobs` row in one transaction.

---

### Phase 3 — Veyomint Academy Portal, Idempotent Checkout & Community/Class Unlock
**Deliverables:**
1. Build Academy public & checkout routes (`src/modules/academy/`, `src/modules/billing/`):
   - `/academy`: Dynamic catalog of `PUBLISHED` animation courses (`academy:courses` cache tag).
   - `/academy/courses/[slug]`: Curriculum (`course_modules` / `course_lessons`), instructor bio, WhatsApp/Telegram/Regular Classes value card, state-aware CTA (`Enroll` vs `Open Workspace` vs `Enrollment Closed`).
   - `/academy/checkout/[slug]`: Inline `Sign Up / Sign In` gate + order summary + `idempotencyKey` checkout trigger.
2. Implement Payment & Fulfillment engine (`src/modules/billing/`):
   - `PaymentProvider` interface + `RazorpayProvider` implementation.
   - `POST /api/academy/checkout` (server-reads `Course.price_minor`, enforces `is_enrollment_open` & optional `max_seats`, creates/reuses `PENDING` order with immutable price snapshot).
   - Shared `fulfillPaidOrder()` inside `prisma.$transaction` using `SELECT ... FOR UPDATE`, `amount_minor` + `currency` check, `payment_events` (`UNIQUE provider_event_id`), `enrollments` upsert (`ACTIVE`), and `outbox_jobs` receipt email enqueue.
   - `POST /api/academy/checkout/verify` and `POST /api/webhooks/razorpay` (raw body `await req.text()`, `<= 256KB`, `crypto.timingSafeEqual`).
3. Build gated Student Workspace (`/academy/dashboard`, `/academy/dashboard/[courseSlug]`, `Cache-Control: no-store, private`):
   - `GET /api/academy/courses/[slug]/workspace` guarded by `requireEnrolledStudent(courseId)`.
   - Renders gated **WhatsApp Community** invite, **Telegram Community** invite, and **Regular Classes** (next live class card + passcode + meeting join link + past recordings & project files).

**Verification Gate 3:**
- Integration tests prove:
  1. Unauthenticated, unenrolled, or `REVOKED` students receive `403` from workspace API and never see WhatsApp/Telegram/meeting URLs in SSR HTML.
  2. Simultaneous `/checkout/verify` + webhook replay results in exactly 1 `PAID` order, 1 `ACTIVE` enrollment, and 1 `outbox_jobs` email.
  3. Amount mismatch in webhook fails fulfillment and never grants enrollment.

---

### Phase 4 — Protected Admin Panel (`/admin`)
**Deliverables:**
1. Build `/admin` layout (`dynamic = 'force-dynamic'`, `Cache-Control: no-store, private`, `requireAdmin()` gate) with clean sidebar navigation.
2. **Overview (`/admin`):** Revenue summary, active enrollments, `NEW` inquiries count, upcoming live classes, failed `DEAD` outbox jobs alert.
3. **Academy Admin (`/admin/academy/**`):**
   - Courses CRUD (`price_minor`, `is_enrollment_open`, `max_seats`, `status`), modules & lessons editor.
   - Community Links editor (`whatsapp_invite_url`, `telegram_invite_url`, 1-click rotation timestamp `rotated_at`).
   - Regular Class Sessions manager (`starts_at`, `platform`, `meeting_url`, `passcode`, `recording_url`, `resources_url`, `is_published`, `status`).
   - Orders & Enrollments manager (cursor-paginated, manual grant/revoke with required `revoked_reason`, all logged in `admin_audit_logs`).
4. **Website CMS Admin (`/admin/cms/**`):**
   - Full CRUD + publish toggles for Services, Products (including `privacy_policy` & `faqs`), Portfolio Projects, Blog Posts, Team Members, Careers & Job Applications, FAQs, Site Settings, and Contact Inquiries workflow (`NEW -> IN_REVIEW -> REPLIED -> ARCHIVED`).
   - Every mutation invokes `revalidateTag(...)` + `revalidatePath(...)` and records `admin_audit_logs`.

**Verification Gate 4:**
- Editing a service, product privacy policy, course price, WhatsApp/Telegram link, or class session in `/admin` reflects immediately on public/student routes without server restart.
- All admin mutations record an `admin_audit_logs` entry and reject non-admin callers (`403`).

---

### Phase 5 — Security Audit, Playwright E2E & Production Launch (`veyomint.com`)
**Deliverables:**
1. Run `.agents/skills/anti-slop-review/SKILL.md` across every route, repository, and UI component.
2. Execute full Playwright E2E suite against a test PostgreSQL DB:
   - Header navigation & mobile `360px` drawer traversal
   - Contact form submission -> Admin inquiry status update
   - Student registration -> Academy checkout -> signed webhook -> Student Dashboard unlock (WhatsApp + Telegram + Regular Classes) -> Admin revocation -> immediate access block
3. Production readiness checks:
   - `DATABASE_URL` (PgBouncer pooler + `statement_timeout = 5000ms`) + `DIRECT_URL` configured
   - Automated daily PostgreSQL backups + PITR enabled
   - Outbox cron job scheduled every 1 minute targeting `/api/internal/outbox/process`
   - `sitemap.xml` & `robots.txt` dynamically generated for `https://veyomint.com`
   - Verify live DNS, TLS, Razorpay live webhook secret, and `/api/health/ready` (`200 OK`) on `https://veyomint.com`.

**Final Release Gate:**
- `tsc --noEmit` = 0 errors
- `lint` = 0 errors
- `vitest run` = 100% passing
- `playwright test` = 100% passing
- `next build` = clean production build

---

## 2. Current Completion Status by Phase

| Phase | Scope | Status | Verification Evidence |
| --- | --- | --- | --- |
| **Phase 0** | Next.js foundation, assets, Prisma schema & PostgreSQL seed | **Completed** | `prisma migrate deploy`, idempotent `pnpm run db:seed`, `/api/health/ready` (`200 OK`) |
| **Phase 1** | DB sessions, RBAC guards, Light/Dark tokens & 7-item header/drawer | **Completed** | Vitest auth/RBAC tests + Playwright `360px` drawer & Light/Dark toggle tests |
| **Phase 2** | Public Website, PostgreSQL CMS, Play Store privacy/support, Outbox | **Completed** | Dynamic SSR/ISR routes + Playwright seeded CMS & Play Store tests + `/api/inquiries` E2E |
| **Phase 3** | Veyomint Academy portal, Razorpay checkout/webhook & gated workspace | **Completed** (live Razorpay keys pending) | Transactional fulfillment/HMAC Vitest tests + Playwright unlock & revocation E2E |
| **Phase 4** | Protected `/admin` overview, Academy manager & CMS APIs/UI | **Completed** (`/admin/cms` UI covers blog & inquiries; full CMS REST APIs ready) | Admin RBAC tests + Playwright Admin inquiry triage, course edit & enrollment revocation E2E |
| **Phase 5** | Anti-slop audit, Playwright live-DB E2E & production build | **Verified Locally** (live deployment pending) | `typecheck`, `lint`, `vitest` (`26/26`), `playwright` (`7/7`), `next build` |

See [08-LAUNCH-CHECKLIST.md](./08-LAUNCH-CHECKLIST.md) for the granular completed vs. remaining launch checklist.

---

## 3. Veyomint-Final roadmap (Phases A–F) — not started

| Phase | Summary | Status |
| --- | --- | --- |
| **A** | `USER` + `CustomerRole` + `staffAcademyId` migration | **Code ready** — run `prisma migrate deploy` on staging/prod |
| **B** | Signup interests, `resolvePostLoginPath`, `/account`, interests API | **Implemented** — Vitest `51/51` |
| **C** | Staff scope from `staffAcademyId`; rosters by enrollment | **Implemented** |
| **D** | Super Admin Users + `PATCH .../access` | **Implemented** — see [13-VEYOMINT-FINAL-COMPLETION-REPORT.md](./13-VEYOMINT-FINAL-COMPLETION-REPORT.md) |
| **E** | Google sign-in + profile link/unlink | **Implemented** (OAuth env + Profile link/unlink deferred) |
| **F** | Store verify, refunds/licenses, coupon floor, quota/seat hardening | **Mostly implemented** (seat hold + webhook `order.paid` deferred) |

Full local verification and browser notes: **[13-VEYOMINT-FINAL-COMPLETION-REPORT.md](./13-VEYOMINT-FINAL-COMPLETION-REPORT.md)**.

**Do not implement** until the execution plan is approved and the current phase gate is defined. Partial local work from an exploratory session should be reconciled (finish A gate or revert) before Phase B.
