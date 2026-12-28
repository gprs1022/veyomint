# 04 — API, Webhook & Security Contracts

## 1. Standard Response Envelope & Pagination

All `/api/*` JSON Route Handlers return deterministic shapes and HTTP status codes:

```json
// Success
{ "ok": true, "data": { ... }, "meta": { "nextCursor": null, "limit": 20 } }

// Error
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | CONFLICT | RATE_LIMITED | INTERNAL_ERROR",
    "message": "Human-readable safe summary",
    "requestId": "req_...",
    "details": []
  }
}
```

### Bounded Pagination Rules
- All list endpoints (`inquiries`, `orders`, `enrollments`, `audit_logs`, `blog`) enforce `limit` (`default = 20`, `max = 100`).
- Use keyset/cursor pagination `(created_at, id)` for operational tables (`orders`, `contact_inquiries`, `admin_audit_logs`). Unbounded `findMany()` calls are forbidden.

---

## 2. Health, Public & Inquiry Endpoints

| Method & Route | Auth / Policy | Purpose | Validation & Abuse Controls |
| :--- | :--- | :--- | :--- |
| `GET /api/health/live` | Public | Process liveness probe (zero DB dependency) | Returns `200 { ok: true }` |
| `GET /api/health/ready` | Public | Readiness probe (`SELECT 1` with 2s timeout) | Returns `503` if PostgreSQL unreachable |
| `POST /api/inquiries` | Public (3 req / 10 min / IP) | Persist lead in `contact_inquiries` + enqueue `SEND_INQUIRY_ALERT` in `outbox_jobs` | Zod (`name`, `email`, `inquiryType`, `message`) + hidden honeypot field; optional `metadata` keys for animation wizard: `creativeProjectType`, `youtubePackageId`, `preferredContact`, `creativeBrief` (≤4KB JSON) — see `inquiryMetadataSchema` |
| `POST /api/careers/[slug]/apply` | Public (3 req / 10 min / IP) | Submit job application for `PUBLISHED` job | Zod + `UNIQUE(job_id, applicant_email)` returns `409 CONFLICT` cleanly |

---

## 3. Authentication & Account Lifecycle Endpoints

| Method & Route | Auth / Rate Limit | Purpose | Security Requirement |
| :--- | :--- | :--- | :--- |
| `POST /api/auth/register` | Public (5 req / 15 min / IP) | Create `STUDENT` account + session + enqueue verification email | Always force `role = 'STUDENT'`; normalize email via `CITEXT`; hash password with `argon2id`/`bcrypt` |
| `POST /api/auth/login` | Public (5 req / 15 min / IP+email) | Verify credentials, create `sessions` row, set HTTP-only cookie | Constant-time password compare; reject `is_active = false`; validate `callbackUrl` matches `/^\/(?!\/)/` |
| `POST /api/auth/logout` | `STUDENT` or `ADMIN` | Mark current `sessions.revoked_at = NOW()` and clear cookie | Sets `Cache-Control: no-store, private` |
| `POST /api/auth/forgot-password` | Public (3 req / 15 min / IP+email) | Create `PASSWORD_RESET` token (`SHA-256` stored) + enqueue email | Always return generic `200 OK` (no email enumeration) |
| `POST /api/auth/reset-password` | Public (5 req / 15 min / IP) | Consume single-use token, update `password_hash`, revoke all active `sessions`, bump `token_version` | Executed atomically in `prisma.$transaction` |

---

## 4. Academy, Checkout & Webhook Endpoints

| Method & Route | Auth / Headers | Purpose | Critical Concurrency & Security Rule |
| :--- | :--- | :--- | :--- |
| `POST /api/academy/checkout` | `STUDENT` or `ADMIN` (`10 req / 15 min / user`) | Create or reuse `PENDING` `Order` for `{ courseSlug, idempotencyKey }` | Verify `Course.status = 'PUBLISHED'`, `is_enrollment_open = true`, optional `max_seats > activeEnrollments`, and no existing `ACTIVE` enrollment. Snapshot DB price into `orders`. |
| `POST /api/academy/checkout/verify` | `STUDENT` or `ADMIN`, `no-store` | Verify client payment callback (`orderId`, `providerOrderId`, `providerPaymentId`, `signature`) | Verify `order.userId === session.user.id` and HMAC-SHA256 signature; call shared `fulfillPaidOrder()` inside `prisma.$transaction` with row lock (`FOR UPDATE`). |
| `POST /api/webhooks/razorpay` | Gateway HMAC (raw body `<= 256KB`) | Authoritative async `payment.captured`, `payment.failed`, `refund.created` handler | Read `await req.text()`, verify `x-razorpay-signature` via `crypto.timingSafeEqual`, verify `amount_minor` & `currency` match `Order`, insert `payment_events` (`UNIQUE provider_event_id`), return `200` for valid-signature unhandled event types. |
| `GET /api/academy/my-courses` | `STUDENT` or `ADMIN`, `no-store` | List active enrollments for current user | Filter strictly by `userId = session.user.id` and `status = 'ACTIVE'` |
| `GET /api/academy/courses/[slug]/workspace` | `STUDENT` (Enrolled) or `ADMIN`, `no-store` | Return gated `whatsappInviteUrl`, `telegramInviteUrl`, and published `class_sessions` (`meetingUrl`, `passcode`, `recordingUrl`, `resourcesUrl`) | Must call `requireEnrolledStudent(course.id)` before querying gated tables; set `Cache-Control: no-store, private`. |

### Dual-Path Fulfillment Contract (`fulfillPaidOrder`)
```ts
// Both /api/academy/checkout/verify and /api/webhooks/razorpay converge here:
// 1. Begin prisma.$transaction
// 2. Lock Order row: SELECT * FROM orders WHERE id = $orderId FOR UPDATE
// 3. If order.status === 'PAID' -> commit & return existing enrollment (idempotent)
// 4. Assert order.status === 'PENDING' && paidAmount === order.totalAmountMinor && paidCurrency === order.currency
// 5. UPDATE orders SET status = 'PAID', provider_payment_id = $pid, paid_at = NOW()
// 6. INSERT payment_events (ON CONFLICT (provider_event_id) DO NOTHING)
// 7. UPSERT enrollments (user_id, course_id, order_id, source = 'PAYMENT', status = 'ACTIVE')
// 8. INSERT outbox_jobs ('SEND_ENROLLMENT_EMAIL', { userId, courseId, receiptNumber })
```

---

## 5. Internal Worker & Admin Endpoints

### Internal Outbox Worker
- `POST /api/internal/outbox/process` — Requires `Authorization: Bearer <CRON_SECRET>` compared via `crypto.timingSafeEqual`. Claims up to `25` `PENDING` `outbox_jobs` (`next_run_at <= NOW()`) using `FOR UPDATE SKIP LOCKED`, sends transactional emails via Resend/SMTP, and records retries with exponential backoff.

### Admin API (`/api/admin/**`)
Every handler and Admin Server Action sets `Cache-Control: no-store, private` and **must** start with:
```ts
const admin = await requireAdmin(); // Verifies DB session, user.isActive === true, user.role === 'ADMIN'
```

| Resource Group | Operations | Side Effects |
| :--- | :--- | :--- |
| `/api/admin/settings` | Read/Update `site_settings` | `revalidateTag('cms:settings')` + `admin_audit_logs` |
| `/api/admin/services` | List/Create/Update/Archive | `revalidateTag('cms:services')` |
| `/api/admin/products` | List/Create/Update/Archive | `revalidateTag('cms:products')` |
| `/api/admin/projects` | List/Create/Update/Archive | `revalidateTag('cms:projects')` |
| `/api/admin/blog` | List/Create/Update/Publish | `revalidateTag('cms:blog')` |
| `/api/admin/team` | List/Create/Update/Reorder | `revalidateTag('cms:team')` |
| `/api/admin/careers` | Manage jobs & review applications | `revalidateTag('cms:careers')` |
| `/api/admin/inquiries` | Cursor-paginated list + status transition (`NEW -> IN_REVIEW -> REPLIED -> ARCHIVED`) | `admin_audit_logs` |
| `/api/admin/academy/courses` | CRUD courses, modules/lessons, toggle `is_enrollment_open`, set/rotate WhatsApp & Telegram URLs | `revalidateTag('academy:courses')` + `rotated_at` + `admin_audit_logs` |
| `/api/admin/academy/classes` | Create/Edit/Publish/Cancel `class_sessions` (meeting URL, passcode, recording URL) | `admin_audit_logs` |
| `/api/admin/academy/enrollments` | Inspect orders/enrollments; manual grant/revoke (`ACTIVE` / `REVOKED` + `revoked_reason`) | `admin_audit_logs` |

---

## 6. OWASP & Backend Hardening Checklist

1. **IDOR Prevention:** Student routes derive `userId` strictly from the verified DB session, never from request body/query params.
2. **Webhook Security:** Read raw body (`req.text()`), cap body size (`<= 256KB`), verify HMAC with `crypto.timingSafeEqual`, and validate `amount_minor` + `currency`.
3. **Price & Seat Tampering Prevention:** Prices come exclusively from PostgreSQL `courses.price_minor`; `max_seats` is checked atomically before enrollment.
4. **Open-Redirect Protection:** Reject external `callbackUrl` / `next` URLs; allow only relative paths matching `/^\/(?!\/)/`.
5. **PII Log Redaction:** Structured logs redact `password`, `token`, `cookie`, `authorization`, `x-razorpay-signature`, and gated invite URLs.
6. **Security Headers (`next.config.ts`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, HSTS, and strict `Content-Security-Policy`.
