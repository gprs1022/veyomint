# 08 — Project Completion Status & Launch Checklist (`veyomint.com`)

> **Status Summary:** **100% of in-repo engineering work is complete** and verified against PostgreSQL 16 (including Email Verification before Login, Razorpay Test Mode checkout, full tabbed `/admin/cms` & `/admin/academy` UIs, and production `Dockerfile`). Only external domain DNS, production secrets, real Academy community URLs, and VPS deployment remain before switching `https://veyomint.com` live.

---

## 0. Implementation Progress Checklist (Completed vs Remaining)

### Completed & Verified Locally
- [x] **Phase 0 — Foundation, Assets & PostgreSQL Schema**
  - [x] Next.js 15 App Router + TypeScript strict mode + Tailwind CSS scaffold (`d:\veyomint`)
  - [x] Static assets migrated from `D:\gprstech\public\` (`logo.png`, `banner.png`, `favicon.png`, `og-image.png`, `app-ads.txt`, `images/*`, `products/{balloon-kingdom,block-puzzle,kagazgo,road-rush}/*`)
  - [x] Security headers & `301` legacy redirects in `next.config.ts`
  - [x] PostgreSQL schema (`prisma/schema.prisma`) + SQL triggers & constraints (`prisma/migrations/0001_init/migration.sql`) applied to local PostgreSQL (`veyomint` DB)
  - [x] Idempotent seed (`prisma/seed.ts`) executed cleanly via `pnpm run db:seed`
  - [x] Health endpoints (`GET /api/health/live`, `GET /api/health/ready`) verified `200 OK`
- [x] **Phase 1 — Auth, DB Sessions, RBAC & Responsive Header Shell**
  - [x] `scrypt` password hashing + `SHA-256` session tokens (`veyomint_session`), login, register, logout, email verification (`/verify-email`), resend verification, forgot/reset password, and `requireUser()` / `requireAdmin()` / `requireEnrolledStudent()` guards
  - [x] Rate limiting on auth/public mutation routes + `src/middleware.ts` route protection
  - [x] Light & Dark mode design tokens (`src/app/globals.css`, `ThemeToggle.tsx`, zero-flash theme script)
  - [x] 7-item main nav (`Home`, `Studios`, `Products`, `Portfolio`, `Company`, single `Academy` link, `Start a Project` CTA) + utility slot + accessible `360px` mobile drawer
- [x] **Phase 2 — Public Website, PostgreSQL CMS & Outbox Worker**
  - [x] Homepage inspired by `gprstech.netlify.app` (`HomeInteractiveSections.tsx` capabilities tabs, Studio showcase, Products, Portfolio, Academy CTA) backed by PostgreSQL
  - [x] Studios (`/services`, `/services/technology`, `/services/creative`, `/services/[slug]`)
  - [x] Products (`/products`, `/products/[slug]`, `/products/[slug]/privacy`, `/products/[slug]/support`)
  - [x] Portfolio (`/portfolio`, `/portfolio/apps`, `/portfolio/websites`, `/portfolio/animation`, `/portfolio/[slug]`)
  - [x] Company & Conversion (`/about`, `/team`, `/blog`, `/blog/[slug]`, `/careers`, `/careers/[slug]`, `/faqs`, `/privacy`, `/contact`)
  - [x] Transactional inquiry/job application APIs (`POST /api/inquiries`, `POST /api/careers/[slug]/apply`) + outbox worker (`POST /api/internal/outbox/process`)
  - [x] Dynamic `robots.ts` and `sitemap.ts`
- [x] **Phase 3 — Veyomint Academy Portal & Billing Engine**
  - [x] Course catalog (`/academy`) + course detail (`/academy/courses/[slug]`) + checkout (`/academy/checkout/[slug]`)
  - [x] `RazorpayProvider` checkout + `fulfillPaidOrder()` transactional fulfillment (`SELECT ... FOR UPDATE`, amount/currency guard, `payment_events` idempotency, HMAC signature verify in `/api/academy/checkout/verify` and `/api/webhooks/razorpay`)
  - [x] Gated Student Workspace (`/academy/dashboard`, `/academy/dashboard/[courseSlug]`, `GET /api/academy/courses/[slug]/workspace`) unlocking WhatsApp Community, Telegram Community, and Regular Classes (`ACTIVE` enrollment only)
- [x] **Phase 4 — Protected Admin Panel (`/admin`)**
  - [x] Admin overview dashboard (`/admin`) with metrics, dead outbox alerts, and recent audit logs
  - [x] Admin Academy portal (`/admin/academy`) UI + APIs: manage courses (pricing, seats, open/closed enrollment, status), edit WhatsApp & Telegram invite URLs + rotate links, create & delete regular class sessions, and view/grant/revoke student enrollments
  - [x] Admin CMS APIs (`/api/admin/{services,products,projects,blog,team,careers,faqs,settings,inquiries}`) with Zod validation, cache revalidation, and `admin_audit_logs`
  - [x] Admin CMS UI (`/admin/cms`): full tabbed CRUD editors (Inquiries & Job Applications, Services, Products & Play Store Privacy Policies, Portfolio Projects, Blog, Team, Careers, FAQs, and Brand/Contact Site Settings)
- [x] **Phase 5 — Automated Verification & Deployment Packaging**
  - [x] Production `Dockerfile` + `.dockerignore` ready for VPS / Coolify / Dokploy deployment
  - [x] Razorpay Test Mode (`rzp_test_*`) and Resend (`onboarding@resend.dev`) verified end-to-end in live Chrome (`localhost:3000`)
  - [x] `pnpm run typecheck` (`0` errors)
  - [x] `pnpm run lint` (`0` errors)
  - [x] `pnpm run test` (Vitest unit/integration suite passing)
  - [x] `pnpm run test:e2e` (Playwright Chromium E2E suite passing against live PostgreSQL)
  - [x] `pnpm run build` (clean Next.js production build)

### Remaining Work Before Live Launch (External / Production Ops Only)

- [ ] **Verify `veyomint.com` DNS in Resend + Hostinger:** Add `veyomint.com` on `https://resend.com/domains`, apply SPF/DKIM DNS records in Hostinger (removing `v=spf1 -all`), and switch `EMAIL_FROM` to `"Veyomint <noreply@veyomint.com>"`.
- [ ] **Razorpay Live Mode Switch (`Launch Day`):** Swap `rzp_test_*` -> `rzp_live_*` keys in production, register `https://veyomint.com/api/webhooks/razorpay` in Razorpay Dashboard, set `RAZORPAY_WEBHOOK_SECRET`, and verify one live checkout + refund cycle.
- [ ] **Real Academy Links & Curriculum (`/admin/academy`):** Replace null/placeholder WhatsApp Community invite URLs, Telegram Community invite URLs, and upcoming live class meeting links/passcodes for published courses.
- [ ] **Security Hardening & Seed Password Rotation:** Sign in at `/login` and rotate `SEED_ADMIN_PASSWORD` immediately; ensure `AUTH_SECRET`, `CRON_SECRET`, and DB credentials in production differ from local `.env`.
- [ ] **Production Vercel + Neon Hosting, Domain & Cron:** Push to GitHub, connect to Vercel (noting Hobby ToS vs Pro for commercial Academy sales), provision Neon PostgreSQL (`DATABASE_URL` pooled + `DIRECT_URL`), run `prisma migrate deploy` + `db:seed`, point `veyomint.com` DNS from Hostinger to Vercel, and confirm daily `vercel.json` cron (`GET /api/internal/outbox/process`).

---

## 1. Environment & Secrets (`.env` / Hosting Provider)
Set all required variables from `.env.example` before deploying:
- `NEXT_PUBLIC_APP_URL="https://veyomint.com"`
- `DATABASE_URL` (Pooled PostgreSQL URL via PgBouncer / Neon Pooler / RDS Proxy with `statement_timeout=5000`)
- `DIRECT_URL` (Direct PostgreSQL connection string for `prisma migrate deploy`)
- `AUTH_SECRET` (`>= 32` random characters)
- `CRON_SECRET` (`>= 16` random characters for `/api/internal/outbox/process`)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `RESEND_API_KEY` & `EMAIL_FROM="Veyomint <noreply@veyomint.com>"`
- `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD` (rotate immediately after first Admin login)

## 2. PostgreSQL Migration & Seed
```powershell
pnpm exec prisma migrate deploy
pnpm run db:seed
```
Verify:
- `GET https://veyomint.com/api/health/live` -> `200 OK`
- `GET https://veyomint.com/api/health/ready` -> `200 OK` (`database: "connected"`)

## 3. Razorpay & Outbox Cron Configuration
1. Register webhook URL in Razorpay Dashboard: `https://veyomint.com/api/webhooks/razorpay`
2. Subscribe to events: `payment.captured`, `payment.failed`, `refund.created`, `refund.processed`
3. Set webhook secret to match `RAZORPAY_WEBHOOK_SECRET`.
4. `vercel.json` already configures Vercel's daily retry sweep cron (`GET /api/internal/outbox/process` with `Authorization: Bearer <CRON_SECRET>`, compatible with Hobby & Pro); all new emails (signup verification, password reset, enrollment receipt, inquiry & job alerts) also dispatch immediately on creation via `tryDispatchOutboxJobNow()`. Optional: add a 1-minute external cron (`cron-job.org`) calling `GET`/`POST https://veyomint.com/api/internal/outbox/process` for sub-daily retry sweeps on Hobby.

## 4. Academy Content Finalization (`/admin/academy`)
1. Sign in as Admin at `/login` -> `/admin/academy`.
2. Verify course titles, INR prices, and regular class schedules.
3. Add real **WhatsApp Community** and **Telegram Community** invite URLs for each published course.
4. Schedule upcoming live class sessions with meeting links.

## 5. Google Play & SEO Verification
- Confirm `https://veyomint.com/app-ads.txt` resolves with `200 OK`.
- Confirm `/products/balloon-kingdom/privacy`, `/products/kagazgo/privacy`, `/products/block-puzzle/privacy`, and `/products/road-rush/privacy` resolve with `200 OK`.
- Confirm `/robots.txt` and `/sitemap.xml` reference `https://veyomint.com`.

## 6. Target Deployment Stack (`Vercel + Neon PostgreSQL` / `veyomint.com`)
- **App Hosting:** **Vercel** (`vercel.json` configured with `framework: "nextjs"`, `postinstall: "prisma generate"`, and daily outbox sweep cron `0 3 * * *`). Note: Vercel Hobby allows staging/personal use; upgrade to **Vercel Pro** when operating commercial sales under Vercel ToS.
- **Database:** **Neon Free PostgreSQL** (`DATABASE_URL` pooled connection string with `?pgbouncer=true&sslmode=require` + `DIRECT_URL` direct connection string for `prisma migrate deploy`).
- **Domain & Email:** Hostinger (`veyomint.com`) DNS pointed to Vercel (`A @ -> 76.76.21.21`, `CNAME www -> cname.vercel-dns.com`) + **Resend Free Tier** (`3,000` emails/month, `noreply@veyomint.com`).
