---
description: Next.js App Router, PostgreSQL, Prisma, and security engineering standards
---

# Next.js + PostgreSQL Engineering Standards

## 1. Next.js App Router Boundaries
- **Default to Server Components:** Only add `'use client'` at leaf interactive components (forms, modals, filters, checkout triggers).
- **No secrets in client bundles:** Never import `prisma`, payment secrets, or `process.env` private keys in client components.
- **Private response headers:** Set `Cache-Control: no-store, private` on `/academy/dashboard/**`, `/api/academy/**`, and `/api/admin/**`.
- **Cache invalidation:** Use `revalidateTag` / `revalidatePath` in Admin mutations so public pages reflect updates immediately.

## 2. PostgreSQL & Prisma Discipline
- **Explicit schema constraints:** Enforce `CITEXT` unique emails, `UNIQUE` slugs, `providerEventId` webhook idempotency, partial unique `(provider, provider_payment_id)`, and `(userId, courseId)` on `enrollments`.
- **Money as integers:** Store all course prices and order amounts in minor currency units (`price_minor`, `total_amount_minor` as `Int`), never `Float`.
- **No network I/O inside DB transactions:** Never call external APIs (email, payment gateway HTTP) inside `prisma.$transaction`. Enqueue side effects into `outbox_jobs` within the transaction instead.
- **Concurrency-safe state transitions:** Lock order rows (`FOR UPDATE`) or use atomic conditional `UPDATE ... WHERE status = 'PENDING'` when fulfilling payments.
- **Bounded queries & N+1 prevention:** Every list query must enforce `limit <= 100` (cursor pagination for feeds/logs) and explicit `select` projections.
- **Migrations only:** Maintain `DATABASE_URL` (pooled) + `DIRECT_URL` (migrations) and always commit Prisma migration SQL files under `prisma/migrations/`.

## 3. Security & Academy Gating
- **Revocable DB sessions & RBAC:** Validate session tokens against `sessions` (`revoked_at IS NULL`, `expires_at > NOW()`, `user.is_active === true`). Every `/api/admin/**` route and Admin Server Action must call `requireAdmin()`.
- **Gated Academy resources:** WhatsApp community links, Telegram community links, and live/recorded class URLs must never be exposed in public SSR props or unauthenticated API responses. Only return them after `requireEnrolledStudent(courseId)` verifies an `ACTIVE` `Enrollment`.
- **Input & redirect validation:** Parse all `req.json()`, query params, and `FormData` with Zod schemas, and restrict login `callbackUrl` redirects to relative paths (`/^\/(?!\/)/`).
