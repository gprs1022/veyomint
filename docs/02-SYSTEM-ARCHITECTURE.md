# 02 — System Architecture (`Next.js + PostgreSQL`)

## 1. Architectural Goals

1. **Single cohesive full-stack codebase:** Next.js App Router serves SEO-optimized public pages (SSR/ISR), authenticated Student Academy routes, protected Admin Panel, and backend Route Handlers/Server Actions in one strongly typed TypeScript repository.
2. **Zero-trust client boundary:** Every authorization check, price calculation, payment verification, and gated Academy link lookup executes exclusively on the server.
3. **Concurrency-safe financial state:** Checkout, gateway callbacks, and webhooks use atomic conditional transitions and row locks inside PostgreSQL transactions so duplicate clicks or concurrent webhook deliveries never double-enroll or corrupt state.
4. **Non-blocking reliable side effects:** Transactional emails and admin alerts use a PostgreSQL **Transactional Outbox** (`outbox_jobs`) instead of performing external HTTP calls inside database transactions.
5. **Clean domain modularity:** Business rules live in `src/modules/*`, decoupled from HTTP transport and React UI.

---

## 2. Layered Application Architecture

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                          CLIENT / BROWSER                               │
│  Public Site (SSR/ISR)  │  Veyomint Academy Portal  │  Admin Panel      │
└────────────┬────────────────────────┬───────────────────────┬───────────┘
             │                        │                       │
             ▼                        ▼                       ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    NEXT.JS APP ROUTER (BFF / EDGE)                      │
│  • Middleware: Request ID (x-request-id), security headers, auth gates  │
│  • Server Components: Read-only SSR data fetching via repositories      │
│  • Server Actions & Route Handlers (/api/*): Zod + Rate Limit + RBAC    │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     DOMAIN LAYER (src/modules/*)                        │
│  ┌──────────────┐  ┌──────────────────┐  ┌───────────────────────────┐  │
│  │     cms      │  │     academy      │  │         billing           │  │
│  │ Services     │  │ Courses/Modules  │  │ Idempotent Checkout       │  │
│  │ Projects     │  │ Class Sessions   │  │ Atomic Order Transition   │  │
│  │ Products     │  │ Community Links  │  │ Webhook HMAC + Idempotency│  │
│  │ Blog/Careers │  │ Enrollment Guard │  │ Outbox Event Enqueue      │  │
│  └──────┬───────┘  └────────┬─────────┘  └─────────────┬─────────────┘  │
└─────────┼───────────────────┼──────────────────────────┼────────────────┘
          │                   │                          │
          ▼                   ▼                          ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                  DATA & INFRASTRUCTURE LAYER (src/lib/*)                │
│  • Prisma Client + PgBouncer Pooler (statement_timeout = 5s)            │
│  • Session Auth (DB-backed revocable sessions + token_version)          │
│  • Transactional Outbox Worker -> Resend / SMTP                         │
│  • Cache Revalidation (revalidateTag / revalidatePath)                  │
│  • Structured JSON Logger (pino + PII redaction) & Object Storage (R2)  │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
                          ┌─────────────────────┐
                          │     PostgreSQL      │
                          │  (Primary Database) │
                          └─────────────────────┘
```

### Folder Responsibility Contract

| Path | Responsibility | Allowed Imports |
| :--- | :--- | :--- |
| `src/app/` | Routing, layouts, thin page shells, API route handlers | `src/modules/**`, `src/components/**`, `src/lib/auth` |
| `src/components/` | Reusable UI primitives (Header, Footer, Cards, Forms, DataTable) | `src/lib/utils`, types |
| `src/modules/<domain>/*.schema.ts` | Zod schemas and inferred DTO types | `zod` |
| `src/modules/<domain>/*.repo.ts` | Pure Prisma database queries with explicit `select` | `src/lib/db`, `*.schema.ts` |
| `src/modules/<domain>/*.service.ts` | Business rules, `$transaction`, RBAC assertions, outbox enqueue, cache invalidation | `*.repo.ts`, `src/lib/*` |
| `src/lib/` | Cross-cutting infra (`db.ts`, `env.ts`, `auth.ts`, `rate-limit.ts`, `payments/`, `logger.ts`) | External SDKs |

---

## 3. Rendering, Caching & Private Response Headers

| Route Group | Rendering Strategy | Cache & Header Policy |
| :--- | :--- | :--- |
| Public Marketing, Services, Products, Portfolio, Blog | Dynamic/ISR (`unstable_cache` with tags: `cms:services`, `cms:products`, `cms:projects`, `cms:blog`) | Admin mutations call `revalidateTag(...)` & `revalidatePath(...)` |
| Academy Catalog (`/academy`, `/academy/courses/[slug]`) | Dynamic/ISR tagged `academy:courses` | Admin course updates call `revalidateTag('academy:courses')` |
| Checkout & Student Dashboard (`/academy/dashboard/**`, `/api/academy/**`) | `dynamic = 'force-dynamic'` | `Cache-Control: no-store, private` (never cached by CDN/browser) |
| Admin Panel (`/admin/**`, `/api/admin/**`) | `dynamic = 'force-dynamic'` | `Cache-Control: no-store, private` + strict `ADMIN` verification |

---

## 4. Authentication, Session Revocation & RBAC

- **Roles:** `STUDENT` (default on registration) and `ADMIN` (seeded/promoted in DB).
- **Session Model:**
  - Database-backed revocable sessions (`sessions` table storing `SHA-256(token)`, `expires_at`, `revoked_at`, `user_agent`, `ip_address`) + HTTP-only, `Secure`, `SameSite=Lax` cookie.
  - Why DB-backed sessions over stateless-only JWTs: immediate revocation on password reset, suspicious activity, or admin suspension (`users.is_active = false` or `users.token_version` bump).
- **Password Hashing:** `argon2id` (memory-hard) or `bcryptjs` (cost >= 12); constant-time credential verification to prevent timing user-enumeration.
- **Open-Redirect Prevention:** All `callbackUrl` / `next` redirect targets after login must be validated to match relative same-origin paths (`/^\/(?!\/)/`).
- **Defense-in-Depth Guards (`src/lib/auth/guards.ts`):**
  - `requireUser()`: Validates session token hash, expiry, `revoked_at IS NULL`, and `user.isActive === true`. Throws `401`.
  - `requireAdmin()`: Calls `requireUser()`, asserts `user.role === 'ADMIN'`. Throws `403`.
  - `requireEnrolledStudent(courseId)`: Calls `requireUser()`, queries `enrollments` for `(userId, courseId)` where `status = 'ACTIVE'` (or permits `ADMIN` preview). Throws `403` otherwise.

---

## 5. Payment & Enrollment State Machine (Concurrency-Safe)

### Design Principles
1. **Server-authoritative pricing:** Checkout accepts `{ courseSlug, idempotencyKey }`, verifies `course.status === 'PUBLISHED'` and `course.isEnrollmentOpen === true`, checks optional `max_seats`, and reads `price_minor` from PostgreSQL.
2. **No race conditions between `/checkout/verify` and `/webhooks/razorpay`:**
   - Both paths call a single shared `fulfillPaidOrder(...)` domain service.
   - Inside `prisma.$transaction`:
     1. Lock the order row (`SELECT * FROM orders WHERE id = $1 FOR UPDATE`) or execute an atomic conditional transition (`UPDATE orders SET status = 'PAID', provider_payment_id = $2, paid_at = NOW() WHERE id = $1 AND status = 'PENDING' RETURNING *`).
     2. Verify `paidAmountMinor === order.totalAmountMinor` and `paidCurrency === order.currency` (if mismatched, mark `FAILED` / flag anomaly and alert admin — never enroll).
     3. Insert `payment_events` (`provider_event_id` has a `UNIQUE` index) for webhook idempotency.
     4. Upsert `enrollments` (`user_id`, `course_id`, `status: 'ACTIVE'`).
     5. Enqueue `SEND_ENROLLMENT_CONFIRMATION` into `outbox_jobs` inside the **same** transaction.
3. **Never perform network I/O inside `prisma.$transaction`:** Gateway order creation happens *before* or outside the DB write lock (or via `PENDING` order creation -> gateway API -> update `provider_order_id`), and email dispatch happens asynchronously via `outbox_jobs`.

```text
  [Student clicks Enroll]
            │
            ▼
  POST /api/academy/checkout (idempotencyKey)
  1. Verify user not already ACTIVE enrolled
  2. Verify course PUBLISHED + is_enrollment_open + seat capacity
  3. Reuse valid PENDING order for idempotencyKey OR create Order(PENDING) + Gateway Order
            │
            ▼
  [Payment Gateway Checkout UI]
       │                        │
       ▼                        ▼
  Client callback          Gateway Webhook
  POST /api/academy/       POST /api/webhooks/razorpay
  checkout/verify          (Raw body <= 256KB, HMAC-SHA256 timingSafeEqual)
       │                        │
       └──────────┬─────────────┘
                  ▼
      fulfillPaidOrder() inside prisma.$transaction:
        1. Lock Order FOR UPDATE (if already PAID -> idempotent 200 OK)
        2. Verify amount & currency match Order snapshot
        3. Atomic transition PENDING -> PAID + set paid_at
        4. Insert PaymentEvent (UNIQUE provider_event_id)
        5. Upsert Enrollment (ACTIVE)
        6. Insert outbox_jobs (SEND_ENROLLMENT_EMAIL)
                  │
                  ▼
     [Async Outbox Worker sends receipt + dashboard email]
     [Student Dashboard immediately reads WhatsApp, Telegram & Classes]
```

---

## 6. Transactional Outbox Pattern (`outbox_jobs`)

External services (Resend/SMTP email, Slack/Discord admin inquiry alerts) can fail or hang. Putting them inside request or payment transactions risks DB lock contention or lost emails.
- Business transactions write a row to `outbox_jobs` (`type`, `payload`, `status = 'PENDING'`).
- A protected worker endpoint (`POST /api/internal/outbox/process`, triggered by Vercel Cron / GitHub Action / system cron every minute with `CRON_SECRET`) claims batches using `FOR UPDATE SKIP LOCKED`, dispatches emails, and retries failures with exponential backoff up to `max_attempts` before moving to `DEAD`.

---

## 7. Gated Academy Resource Delivery

- `course_community_links` (`whatsapp_invite_url`, `telegram_invite_url`) and `class_sessions` (`meeting_url`, `recording_url`, `passcode`, `resources_url`) are **strictly isolated** from public queries.
- Public queries never join or return these columns.
- Student workspace reads set `Cache-Control: no-store, private` and pass `requireEnrolledStudent(course.id)` on every request so a refunded or revoked enrollment loses access immediately.
- Admin can rotate compromised WhatsApp/Telegram invite URLs (`rotated_at`, `rotated_by_id`) and toggle `class_sessions.is_published` so draft classes aren't exposed early.

---

## 8. Database Governance, Rate Limiting & Observability

- **Connection Pooling:** Configure `DATABASE_URL` with PgBouncer / connection pooler in production and `DIRECT_URL` for `prisma migrate deploy`. Enforce `statement_timeout = 5000ms` on OLTP queries.
- **Bounded Pagination:** Every list query enforces `limit` (`default = 20`, `max = 100`) using cursor pagination (`created_at`, `id`) for feeds/logs.
- **Rate Limiting:** Sliding-window rate limits backed by Redis (Upstash) or PostgreSQL unlogged/indexed bucket table:
  - `POST /api/auth/login`, `/register`, `/forgot-password`: `5 req / 15 min` per IP + email
  - `POST /api/inquiries`, `/api/careers/*/apply`: `3 req / 10 min` per IP + honeypot field
  - `POST /api/academy/checkout`: `10 req / 15 min` per `userId`
- **Logging & Health:**
  - `pino` structured JSON logs carrying `requestId`, `userId`, `route`, `durationMs`, with automatic redaction of `password`, `authorization`, `cookie`, `signature`, and `inviteUrl`.
  - `/api/health/live` (process liveness, zero DB) and `/api/health/ready` (`SELECT 1` with 2s timeout).
- **Backups & Disaster Recovery:** Daily automated PostgreSQL snapshots + Point-in-Time Recovery (PITR) enabled; test restore quarterly.
