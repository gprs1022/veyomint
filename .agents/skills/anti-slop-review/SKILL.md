---
name: anti-slop-review
description: Audit a Next.js + PostgreSQL feature, page, or PR for AI slop, security gaps, missing states, and architectural drift before marking work complete.
---

# Anti-Slop Production Review Checklist

Run this review before finishing any feature or phase in Veyomint.

## 1. Security & Data Access Audit
1. Confirm every Admin mutation/query enforces `requireAdmin()` on the server.
2. Confirm paid Academy data (WhatsApp links, Telegram links, Zoom/Meet/recording URLs) is gated behind `requireEnrolledStudent(courseId)` and never leaked in public API responses or RSC serialized payloads.
3. Confirm all user inputs pass through Zod schemas and money calculations happen strictly server-side from database `Course.priceMinor`.
4. Confirm webhook endpoints verify cryptographic HMAC signatures on the raw request body and handle duplicate events idempotently.

## 2. Database & Performance Audit
1. Check Prisma queries for missing `select` projections, unbounded `findMany()` calls without pagination, or N+1 loops.
2. Verify foreign keys, unique constraints, and indexes exist for all queried fields.
3. Verify `revalidateTag` / `revalidatePath` runs after CMS or Academy updates.

## 3. UI & UX Polish Audit
1. Check for hardcoded fake stats, duplicate team profiles, leftover `gprstech` branding errors, or placeholder text.
2. Verify loading, empty, validation error, and server error states exist.
3. Verify keyboard navigation, visible focus states, contrast, and zero horizontal overflow on mobile (`360px`) and desktop (`1440px`).

## 4. Verification Gates
Run before sign-off:
- TypeScript check (`tsc --noEmit`)
- Linter (`eslint` / `oxlint`)
- Unit & integration tests (`vitest`)
- Production build (`next build`)
