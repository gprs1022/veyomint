# Veyomint Threat Model & Security Hardening Baseline (`THREAT_MODEL.md`)

> **Status:** Initial baseline generated from static analysis of `d:\veyomint` (`next.config.ts`, `src/middleware.ts`, `src/lib/crypto.ts`, `src/lib/rate-limit.ts`, `src/lib/auth/*`, `src/lib/url.ts`, `.gitignore`, and the 75 route handlers under `src/app/api/**`).
> **Important:** No application is completely vulnerability-free. This document tracks **verified existing controls**, **real gaps found**, and **prioritized mitigations** for continuous hardening under OWASP Top 10, OWASP API Security Top 10, ASVS, and CWE Top 25.

---

## 1. High-Value Assets

1. **User Credentials & Sessions** (`users.password_hash`, `sessions.token_hash`, `veyomint_session` cookie).
2. **Privileged Roles & Multi-Tenant Scope** (`SUPER_ADMIN`, `ACADEMY_ADMIN` + `staffAcademyId`, `UserCapability`).
3. **Payment & Billing Records** (Razorpay orders, signatures, webhook events, coupons, enrollments, store licenses).
4. **Gated Academy Content** (paid live/recorded class links, WhatsApp/Telegram community invites).
5. **Private Digital Store Assets** (licensed rigs, PSD backgrounds, download endpoints `/api/store/download/[licenseId]`).
6. **Secrets & Infrastructure** (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `CRON_SECRET`, Razorpay secrets, `RESEND_API_KEY`, `GOOGLE_CLIENT_ID`).
7. **Public CMS Integrity & Brand Trust** (published pages, team profiles, verified creator directory, SEO redirects).

---

## 2. Attack Surface & Entry Points

| Surface | Key Entry Points | Trust Boundary |
|---|---|---|
| Public SSR & CMS | `src/app/(public)/*`, `/api/inquiries`, `/api/careers/[slug]/apply`, `/api/media/[slug]` | Anonymous Internet → Next.js App Router |
| Authentication | `/api/auth/{register,login,logout,me,google,forgot-password,reset-password,verify-email,resend-verification}` | Anonymous → Session DB (`sessions`) |
| Account Hub | `/account/*`, `/api/account/{profile,interests,capabilities,capabilities/apply}` | Authenticated `USER` → Own data |
| Academy Portal | `/academy/*`, `/api/academy/{checkout,checkout/verify,my-courses,student,courses/[slug]/workspace}` | Authenticated → Enrolled `ACTIVE` tenant course |
| Creative Store | `/store/*`, `store.veyomint.com` rewrite, `/api/store/{checkout,checkout/verify,coupons/validate,creators/apply,download/[licenseId],verify-license}` | Public / Buyer → License-gated downloads & orders |
| CMS Admin | `/admin/*`, `/api/admin/**` (27 routes) | `SUPER_ADMIN` (`requireAdmin()`) |
| Academy Admin | `/academy-admin/*`, `/api/academy-admin/**` (5 routes) | `ACADEMY_ADMIN` scoped to `staffAcademyId` |
| Super Admin | `/super-admin/*`, `/api/super-admin/**` (12 routes) | `SUPER_ADMIN` (`requireSuperAdmin()`) |
| Webhooks & Internal | `/api/webhooks/razorpay`, `/api/internal/outbox/process` | External Razorpay / Vercel Cron → Server |
| Health | `/api/health/{live,ready}` | Public probe → DB `SELECT 1` |

---

## 3. STRIDE Threat Summary

| STRIDE | Threat Scenario | Existing Control (Verified) | Gap / Missing Control | Mitigation |
|---|---|---|---|---|
| **S — Spoofing** | Forged session cookie or spoofed webhook | 32-byte `base64url` opaque tokens hashed with SHA-256 in Postgres (`src/lib/crypto.ts`, `src/lib/auth/session.ts`); `verifyHmacSha256Hex()` uses `timingSafeEqual`. | No MFA on `SUPER_ADMIN` / `ACADEMY_ADMIN`; `AUTH_SECRET` strength enforced by Zod only when env loaded. | Add TOTP/passkey MFA plan for privileged roles; audit webhook handler replay/signature checks in regression tests. |
| **T — Tampering** | Client alters price, role, `academyId`, or payment status | Server-side guards (`requireSuperAdmin`, `requireAcademyAdmin`, `requireEnrolledStudent`); Zod validation contract in `AGENTS.md`. | Needs formal per-route API security inventory verifying every one of the 75 handlers uses allowlisted updates. | Maintain automated negative authorization tests for every privileged route + checkout price tampering tests. |
| **R — Repudiation** | Privileged admin modifies roles/refunds/settings without trail | `outbox_jobs` and session metadata (`userAgent`, `ipAddress`) exist. | Verify all destructive admin actions write immutable audit log records. | Enforce audit log writes for role changes, deletes, refunds, and license revocations. |
| **I — Information Disclosure** | Secret leaks, stack traces, gated Academy URLs, or PII in errors | `poweredByHeader: false`; `no-store, private` headers on protected prefixes in `src/middleware.ts`; `.gitignore` excludes `.env`, `.env*.local`, `.vercel`; `X-Robots-Tag: noindex, nofollow` on private routes. | No `Content-Security-Policy` header in `next.config.ts`; account Privacy/Notifications settings are still "Coming soon" stubs; no automated git-history secret scan in CI. | Add compatible CSP (tested with Razorpay, Google Auth, Three.js, analytics); add secret scanning in GitHub Actions. |
| **D — Denial of Service** | Brute force, spam inquiries, API flooding on serverless | `enforceRateLimit()` sliding-window limiter exists in `src/lib/rate-limit.ts`. | **In-memory `Map` only** — does not synchronize across Vercel serverless instances. No CAPTCHA / Turnstile on public forms. | Move rate limiting to distributed store (e.g., Upstash Redis / Vercel Firewall WAF rules) for production; evaluate Turnstile on `/api/inquiries`, `/api/auth/register`, and `/api/store/creators/apply`. |
| **E — Elevation of Privilege** | `USER` or cross-tenant `ACADEMY_ADMIN` accesses admin/other academy API | `requireAcademyAdmin()` enforces `requestedAcademyId === staffAcademyId` and `status === ACTIVE`; `requireEnrolledStudent()` verifies `ACTIVE` enrollment & academy. | `middleware.ts` only checks cookie presence (correct for Edge, but every handler must independently call guards); `host.startsWith("store.veyomint.")` is looser than exact allowlist. | Tighten store subdomain matching to exact configured hosts; verify all 44 admin/academy-admin/super-admin handlers in automated negative RBAC tests. |

---

## 4. Verified Existing Controls (Strengths)

- **Password hashing:** `scrypt` with random 16-byte salt and `timingSafeEqual` verification (`src/lib/crypto.ts`).
- **Session lifecycle:** Cryptographically random 32-byte tokens stored as SHA-256 hashes in PostgreSQL; `httpOnly`, `sameSite: "lax"`, `secure` in production, `revokeSessionByRawToken()` & `revokeAllUserSessions()`.
- **Timing-safe comparisons:** `verifyHmacSha256Hex()` and `constantTimeStringEqual()` in `src/lib/crypto.ts`.
- **RBAC & tenant isolation:** `requireUser()`, `requireSuperAdmin()`, `requireAdmin()`, `requireAcademyAdmin(requestedAcademyId?)`, `requireEnrolledStudent(courseId)` in `src/lib/auth/guards.ts`.
- **URL sanitization:** `toSafeExternalUrl()`, `toSafeAssetUrl()`, `extractYouTubeVideoId()` in `src/lib/url.ts`.
- **HTTP security headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security` (`next.config.ts`).
- **Secret hygiene baseline:** `.gitignore` ignores `.env`, `.env*.local`, `.vercel`.
- **Environment separation:** `middleware.ts` prevents indexing of private/checkout/auth routes and attaches `Cache-Control: no-store, private` + `x-request-id`.

---

## 5. Missing Controls & Prioritized Remediation Plan

### P0 — Immediate (Before Heavy Traffic / Paid Ads)
1. **Distributed Rate Limiting & Bot Protection:** Replace or back `src/lib/rate-limit.ts` (currently in-memory `Map`) with Redis/Upstash or Vercel Firewall WAF rate-limiting rules on auth, checkout, inquiries, creator apply, and downloads.
2. **Content-Security-Policy (CSP):** Design and test a strict compatible CSP header in `next.config.ts` (allow Razorpay checkout, Google Sign-In, Three.js/WebGL, and configured analytics). Start in `Content-Security-Policy-Report-Only` before enforcing.
3. **CI Security Gate (`.github/workflows/ci.yml`):** Currently **no `.github/workflows`** exists. Add minimal least-privilege (`permissions: contents: read`) workflow running `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm audit --prod`, and secret scanning.
4. **Payment & License Edge-Case Regression Verification (Phase F):** Verify Razorpay webhook idempotency, invalid signature, wrong amount/currency, concurrent checkout, coupon floor, refund license revocation, and download quota in Vitest against real handlers.

### P1 — Hardening (Next Sprint)
5. **Privileged MFA:** Evaluate TOTP / WebAuthn MFA for `SUPER_ADMIN` and `ACADEMY_ADMIN` accounts, plus re-authentication before role changes, refunds, and password/email updates.
6. **Exact Subdomain Allowlist:** Replace `host.startsWith("store.veyomint.")` in `src/middleware.ts` with an exact host allowlist set (plus optional env-configured preview host).
7. **Complete API Security Inventory:** Audit all **75** `src/app/api/**/route.ts` handlers into a tracked matrix (method, auth guard, permission, tenant scope, Zod schema, rate limit, response projection, test status).
8. **Global Privacy Controls:** Replace "Coming soon" stubs in `/account/settings` (Notifications & Privacy) to align with India DPDP, UK/EU GDPR, and US CCPA rights.

### P2 — Ongoing Operations
9. **Node.js Runtime Alignment:** Align local/CI Node runtime to **Node 22 LTS** (matching `Dockerfile` and `package.json` `engines` `<23`).
10. **Dependency & Supply Chain Reviews:** Track `pnpm audit`, review `allowBuilds` packages in `pnpm-workspace.yaml`, and keep `pnpm-lock.yaml` strictly pinned in CI.
11. **Database Backups & Incident Response:** Document Neon backup retention/restore drills and compromised-admin revocation runbook (`revokeAllUserSessions()`).
12. **File Upload Verification:** Maintain MIME + magic-byte signature validation, size limits, sanitized filenames, private storage, and non-predictable signed/authorized downloads for Store assets.

---

## 6. Explicit Non-Claims / Scope Notes

- This audit is **static-code inspection** only — live dynamic penetration testing (DAST), production header probing, Neon DB permission review, and Vercel WAF settings inspection were **not** executed in this pass.
- No payment secrets, database credentials, or personal data were reproduced in this file.
