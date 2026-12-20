# 11. Complete Backend Modules & API Reference (65 Routes)

This document catalogs all backend domain modules (`src/modules/`), shared libraries (`src/lib/`), security/multi-tenant controls, and **all 65 Next.js App Router API endpoints (`src/app/api/**/route.ts`)**.

---

## 1. Domain Module Architecture (`src/modules/`)

| Module | Files | Responsibility |
| --- | --- | --- |
| **`auth`** | `auth.schema.ts`, `auth.service.ts` | Registration (unverified), constant-time scrypt login, open-redirect-safe `sanitizeCallbackUrl`, email verification token consumption, anti-enumeration resend & password reset |
| **`academy`** | `academy.repo.ts`, `academy.schema.ts`, `academy-admin.service.ts` | Course catalog, enrolled workspace (`requireEnrolledStudent`), multi-tenant Academy Admin CRUD with FK guards (`assertCourseInAcademy`, `assertBatchInAcademy`, `assertTeacherInAcademy`, `assertUserInAcademy`) |
| **`admin`** | `admin.service.ts` | Operations overview metrics, cache tag invalidation (`revalidateTag`/`revalidatePath`), audit logging (`AdminAuditLog`) |
| **`billing`** | `payment-provider.ts`, `billing.service.ts`, `webhook.service.ts` | `RazorpayPaymentProvider` class (order creation, checkout HMAC verify, webhook HMAC verify), atomic Academy enrollment fulfillment, refund revocation, shared webhook router (`Order` vs `StoreOrder`) |
| **`cms`** | `cms.repo.ts`, `cms.types.ts`, `inquiries.schema.ts`, `inquiries.service.ts`, `outbox.service.ts` | Cached CMS readers (`unstable_cache`), contact/job inquiry persistence with honeypot, Resend transactional email outbox (throws in production if `RESEND_API_KEY` missing) |
| **`seo`** | `seo.repo.ts`, `seo.schema.ts`, `seo.service.ts` | Dynamic metadata overrides, `LocationPage` hubs, `RedirectRule` management, automated SEO health issue scanner |
| **`store`** | `store.schema.ts`, `store.repo.ts`, `store.service.ts` | Digital assets catalog, non-stackable coupon engine, `StoreOrder` checkout, 16-char unambiguous license code generator (`XXXX-XXXX-XXXX-XXXX`), masked public verification |

---

## 2. Core Libraries (`src/lib/`)

| File | Purpose |
| --- | --- |
| `src/lib/db.ts` | Singleton Prisma Client (PostgreSQL) |
| `src/lib/env.ts` | Zod environment validator |
| `src/lib/http.ts` | Standardized `apiOk` / `apiError` / `handleApiError`, typed `AppError` subclasses, `PRIVATE_NO_STORE_HEADERS`, hardened `getClientIp()` (prefers `x-vercel-forwarded-for` → `x-real-ip` → `x-forwarded-for`) |
| `src/lib/crypto.ts` | `scrypt` password hashing/verification, `sha256Hex`, `generateOpaqueToken`, HMAC-SHA256 verification |
| `src/lib/rate-limit.ts` | Window-based `enforceRateLimit` throwing `429` with `Retry-After` |
| `src/lib/logger.ts` | Structured JSON logger (`pino`) |
| `src/lib/url.ts` | Safe URL sanitizers (`toSafeExternalUrl`, `toSafeAssetUrl`, `extractYouTubeVideoId`) |
| `src/lib/auth/session.ts` | Revocable PostgreSQL `Session` cookies (`veyomint_session`), optional cross-subdomain `AUTH_COOKIE_DOMAIN` |
| `src/lib/auth/guards.ts` | `requireUser()`, `requireAdmin()`, `requireAcademyAdmin()`, `requireSuperAdmin()`, `getRoleHomePath()` |
| `src/lib/seo/{metadata,schema}.ts` | `buildPageMetadata`, `NOINDEX_ROBOTS`, JSON-LD builders (`Organization`, `Service`, `Course`, `SoftwareApplication`, `CreativeWork`, `ProfilePage`, `BlogPosting`, `JobPosting`) |

---

## 3. Complete API Endpoint Matrix (65 Routes)

*(Every protected endpoint enforces server-side RBAC. All private responses include `Cache-Control: no-store, private`. Import [veyomint.postman_collection.json](file:///d:/veyomint/postman/veyomint.postman_collection.json) to exercise the API surface (**102 handlers**, **112 Postman requests** in **11 folders**). Re-sync after API changes: `node scripts/sync-postman-collection.mjs`.)*

### A. Health, Media & Internal Cron (4 routes)
| Method | Endpoint | Guard | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health/live` | Public | Liveness check |
| `GET` | `/api/health/ready` | Public | Readiness check (PostgreSQL connection) |
| `GET` | `/api/media/[slug]` | Public | Streams uploaded DB media assets |
| `POST` | `/api/internal/outbox/process` | `CRON_SECRET` | Processes pending `outbox_jobs` email queue |

### B. Authentication (8 routes)
| Method | Endpoint | Rate Limit | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | 5 / 15m | Create unverified `STUDENT` account + enqueue verification email |
| `POST` | `/api/auth/login` | 5 / 15m | Constant-time password login; blocks unverified (`403 EMAIL_NOT_VERIFIED`); sets HttpOnly session cookie |
| `POST` | `/api/auth/logout` | Public | Revokes current session & clears cookie |
| `GET` | `/api/auth/me` | Session | Returns authenticated user profile |
| `POST` | `/api/auth/verify-email` | 10 / 15m | Consumes `EMAIL_VERIFY` token & stamps `emailVerifiedAt` |
| `POST` | `/api/auth/resend-verification` | 3 / 15m | Issues fresh verification token (anti-enumeration) |
| `POST` | `/api/auth/forgot-password` | 3 / 15m | Issues single-use `PASSWORD_RESET` token (anti-enumeration) |
| `POST` | `/api/auth/reset-password` | 5 / 15m | Resets password, increments `tokenVersion`, revokes all sessions |

### C. Public Inquiries & Careers (2 routes)
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/inquiries` | Contact / product support inquiry (honeypot + outbox alert) |
| `POST` | `/api/careers/[slug]/apply` | Job application (duplicate email protection + honeypot) |

### D. Academy Student & Billing (5 routes)
| Method | Endpoint | Guard | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/academy/my-courses` | `requireUser()` | Active enrollments & batch info |
| `GET` | `/api/academy/courses/[slug]/workspace` | Enrolled Student | Protected WhatsApp/Telegram links, live classes, lessons |
| `POST` | `/api/academy/student` | `requireUser()` | Lesson progress, assignments, assessments, support tickets, profile/password update |
| `POST` | `/api/academy/checkout` | `requireUser()` | Creates server-authoritative Razorpay course order |
| `POST` | `/api/academy/checkout/verify` | `requireUser()` | Verifies Razorpay HMAC signature & fulfills enrollment |

### E. Academy Admin — Multi-Tenant (5 routes)
| Method | Endpoint | Guard | Purpose |
| --- | --- | --- | --- |
| `GET/PATCH` | `/api/academy-admin/overview` | `requireAcademyAdmin()` | Tenant metrics & academy branding |
| `GET/POST` | `/api/academy-admin/students` | `requireAcademyAdmin()` | Register/update students, grant/revoke enrollment (`batchId` & `userId` tenant-verified) |
| `GET/POST` | `/api/academy-admin/academics` | `requireAcademyAdmin()` | Courses, batches, teachers, live sessions |
| `POST` | `/api/academy-admin/lms` | `requireAcademyAdmin()` | Materials, attendance, assignments, grading, assessments, invoices, certificates, announcements, ticket replies |
| `GET` | `/api/academy-admin/reports` | `requireAcademyAdmin()` | Enrollment CSV export (formula-injection neutralized via leading `'`) |

### F. Creative Store (`store.veyomint.com` — 6 routes)
| Method | Endpoint | Guard | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/store/coupons/validate` | Public (20/min) | Validates single non-stackable promo code |
| `POST` | `/api/store/checkout` | **`requireUser()`** | Creates server-authoritative Razorpay `StoreOrder` (`notes.scope = "store"`) |
| `POST` | `/api/store/checkout/verify` | Public/Session | Verifies HMAC signature, marks `PAID`, generates `AssetLicense` keys |
| `POST` | `/api/store/verify-license` | Public (20/min) | Public license lookup returning masked buyer name |
| `GET` | `/api/store/download/[licenseId]` | Owner or `SUPER_ADMIN` | Download proxy enforcing active license & `downloadCount < maxDownloads` |
| `POST` | `/api/store/creators/apply` | Public (5/10m) | Dedicated Voice Artist / Script Writer application (honeypot + outbox alert) |

### G. Admin Store Manager (1 route, 10 actions)
| Method | Endpoint | Guard | Actions |
| --- | --- | --- | --- |
| `GET/POST` | `/api/admin/store` | `requireSuperAdmin()` | `CREATE_ASSET`, `DELETE_ASSET`, `CREATE_COUPON`, `TOGGLE_COUPON`, `TOGGLE_LICENSE`, `CREATE_VOICE_ARTIST`, `DELETE_VOICE_ARTIST`, `CREATE_SCRIPT_WRITER`, `DELETE_SCRIPT_WRITER` |

### H. Admin CMS & Legacy Academy (25 routes)
Protected by `requireAdmin()`:
- Overview & Settings: `/api/admin/overview`, `/api/admin/settings`, `/api/admin/media`
- Inquiries: `/api/admin/inquiries`, `/api/admin/inquiries/[id]`
- Content CRUD (List/Create + Update/Delete):
  - `/api/admin/services`, `/api/admin/services/[id]`
  - `/api/admin/products`, `/api/admin/products/[id]`
  - `/api/admin/projects`, `/api/admin/projects/[id]`
  - `/api/admin/blog`, `/api/admin/blog/[id]`
  - `/api/admin/team`, `/api/admin/team/[id]`
  - `/api/admin/careers`, `/api/admin/careers/[id]`
  - `/api/admin/faqs`, `/api/admin/faqs/[id]`
- Legacy Academy: `/api/admin/academy/courses`, `/api/admin/academy/courses/[id]`, `/api/admin/academy/courses/[id]/community`, `/api/admin/academy/classes`, `/api/admin/academy/classes/[id]`, `/api/admin/academy/enrollments`

### I. Super Admin & SEO (8 routes)
Protected by `requireSuperAdmin()`:
- `/api/super-admin/overview`
- `/api/super-admin/academies`, `/api/super-admin/academies/[id]`
- `/api/super-admin/academy-admins`, `/api/super-admin/academy-admins/[id]`
- `/api/super-admin/announcements`
- `/api/super-admin/seo`, `/api/super-admin/seo/[id]`

### J. Webhooks (1 route)
- `POST /api/webhooks/razorpay` — Verifies raw-body HMAC-SHA256 using `RAZORPAY_WEBHOOK_SECRET`, handles idempotent `payment.captured` (routes to Academy `Order` or Store `StoreOrder`) and `refund.processed`.

---

## 4. Security Controls Summary
- **No `dangerouslySetInnerHTML`** (custom XSS-safe `MarkdownContent`).
- **Server-side authorization** on every mutating endpoint & paid resource.
- **Multi-tenant FK guards** across every Academy Admin write.
- **CSV formula injection neutralization** in `/api/academy-admin/reports`.
- **Single-use hashed tokens** (`sha256Hex`) for email verification & password reset.
- **Zero hardcoded secrets**; dev (`rzp_test_...`) and prod (`rzp_live_...`) keys strictly separated.
