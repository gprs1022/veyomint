# 35 — Staging Preparation & Production Gate Report

**Date:** 2027-01-02  
**Base revision:** `08a48972` + uncommitted acceptance/staging-prep tree  
**Runtime verified:** `http://127.0.0.1:3101` (fresh `next build`, production `next start`)  
**Independent baseline:** doc **34** + `qa-evidence/rc-3101/rc-3101-results.json`

---

## Executive decision

**READY FOR CONTROLLED STAGING DEPLOYMENT**

Staging must close **Gates D, E, F** and apply **approved catalog unpublish** on the staging/production database before production cutover. No deploy, commit, or push performed in this pass.

---

## 1. Public Razorpay live-test catalog (§2)

| Entity | Slug / SKU | Status (local inventory) | Financial ties |
|--------|------------|---------------------------|----------------|
| Academy course | `razorpay-live-test-1-inr` | `PUBLISHED` (pre-PO apply) | `0` enrollments, `0` orders in dry-run inventory |
| Store asset | `razorpay-live-test-1-inr` / `VST-TEST-1INR` | `PUBLISHED` (pre-PO apply) | `2` licenses, `2` order line items (historical — **retained**) |

**Plan (no deletes):** set both to **`DRAFT`** via existing `PublishStatus` — same as `docs/30-PAYMENT-LIVE-TEST-SCENARIOS.md` §9.

**Tool:** `scripts/qa-unpublish-razorpay-test-catalog.mjs`  
- Dry-run: `node --env-file=.env scripts/qa-unpublish-razorpay-test-catalog.mjs`  
- Local apply (PO approval required for production): `--apply` (local DB guard only)

**Verification (post-apply):** `/academy` and `/store/shop` HTML must not list “Razorpay Live Test”; direct `/academy/courses/razorpay-live-test-1-inr` and `/store/shop/razorpay-live-test-1-inr` should 404 or draft-gate per existing routes.

**Status:** **PENDING PO APPROVAL** — script ready; production/staging DB change not executed after dotenv guard added.

Evidence: `qa-evidence/staging-prep/razorpay-test-catalog-unpublish.json` (inventory + apply attempt log).

---

## 2. Mobile consent banner overlap (§3)

**Issue (doc 34):** at `375×812`, top-fixed banner overlapped Academy eyebrow / hero line.

**Fix:** `AnalyticsScripts.tsx` — mobile banner anchored to **bottom** with safe-area inset (desktop unchanged: bottom-right).

| Check | Result |
|-------|--------|
| Playwright P5-007 @ `375×812` (hero `h1`, eyebrow, primary CTAs vs banner) | **PASS** |
| `npm run check` | **PASS** `160/160` |
| Horizontal overflow @ 320 / 375 / 390 | Not regressed (doc 34 matrix) |

**Evidence**

- Before (independent): `qa-evidence/staging-prep/consent-375-before-rc3101.png` (from rc-3101)
- After (P5-007): `qa-evidence/staging-prep/consent-375-after.png`

**Gate F (full):** **PENDING** — staging host + PO visual sign-off; local runtime passes with `NEXT_PUBLIC_GTM_ID` set (build includes banner).

---

## 3. Nested `<main>` on `/store/account` (§4)

**Cause:** `StoreLayoutClient` wrapped all store routes in `<main>`; `/store/account` also uses `AuthenticatedWorkspaceFrame` `<main>`.

**Fix:** account workspace routes use `<div className="flex-1">` instead of nested `<main>`.

**Verification:** code-level fix; re-run doc 34 nested-main probe on next independent pass (expected `nestedMains: 0`).

**Changed:** `src/components/store/StoreLayoutClient.tsx`

---

## 4. Team LinkedIn URL (§5)

First `/team` LinkedIn link → `https://www.linkedin.com/company/gprstech`.

**Finding:** matches **Pradeep Singh** founder card in `prisma/seed.ts` and verified canonical data in `docs/05-CLEAN-SEED-DATA.md` (legacy GPRS Tech company profile, not an erroneous URL).

**PO decision (2027-01-02):** switch founder **LinkedIn** to `https://www.linkedin.com/company/veyomint`.

**Code:** `prisma/seed.ts` (Pradeep Singh `socialLinks`). Existing CMS/DB rows on staging/production: update via **Admin → Team** (or re-seed only on empty DB) — **no production DB script run** this pass.

---

## 5. Enrolled course workspace (§6)

**Prior issue:** `student@veyomint.local` redirected to public course page (no `ACTIVE` enrollment).

**Fix:** `scripts/qa-phase4-prepare-fixtures.mjs` now upserts **`ACTIVE`** `enrollment` linked to the fixture PAID academy order for `2d-character-animation-fundamentals`.

**Verification (local, post-fixture refresh):**

| Check | Result |
|-------|--------|
| `GET /academy/dashboard/2d-character-animation-fundamentals` (student session) | **200**, stays on dashboard path |
| `GET /api/.../workspace` as `buyer@veyomint.local` | **403** |
| Playwright `e2e/phase21-hotfix-workspace.spec.ts` | **PASS** |

Evidence: `qa-evidence/staging-prep/staging-prep-http-verify.json` (workspace section; re-run after auth refresh).

---

## 6. Gate D — Razorpay test-mode E2E

| Prerequisite | State |
|--------------|--------|
| `RAZORPAY_KEY_ID` test (`rzp_test_*`) on isolated staging | **Not configured** in local verification (`live` when `.env` loaded) |
| Webhook tunnel / staging secret | **Not available** this pass |
| Vitest billing / webhook unit tests | **PASS** (`tests/billing.test.ts`, etc.) |

**Status:** **BLOCKED** — execute on staging with test keys only per `docs/30-PAYMENT-LIVE-TEST-SCENARIOS.md` (subset: success, fail/cancel, duplicate webhook). **No real payments.**

---

## 7. Gate E — Registration & password recovery

| Check | Local/staging run |
|-------|-------------------|
| Schema / verification unit tests | **PASS** |
| Live register → mail → verify → login | **NOT RUN** |
| Forgot-password → reset → old password rejected | **NOT RUN** |

**Blocker:** no approved disposable-mail sink on staging this pass. Respect rate limits; no customer email.

**Status:** **BLOCKED** on staging mail + PO-approved disposable accounts.

---

## 8. Gate F — GTM consent (runtime)

| Check | Result |
|-------|--------|
| Banner renders with GTM id (local prod build) | **YES** (P5-007) |
| Hero overlap @ 375×812 | **PASS** (after bottom anchor) |
| Accept / decline persistence | **Not re-tested** (existing `localStorage` key unchanged) |
| Staging-only analytics policy | **PENDING** |

**Status:** **PARTIAL** locally — **BLOCKED** for production sign-off until staging verification.

---

## 9. Staging environment prerequisites (§10)

Documented architecture (no invented infra):

| Requirement | Source |
|-------------|--------|
| Hosting | Vercel + Neon Postgres (`README.md`, doc **31**) |
| Separate staging DB | Neon branch / second database — **PO/DevOps** |
| Payments | `rzp_test_*` + `RAZORPAY_WEBHOOK_SECRET` on staging only (`docs/13-ENVIRONMENT-DEPLOYMENT-AND-RUNBOOK.md`) |
| Email | Resend test/from domain or mail sink |
| Auth | Same session model; `AUTH_COOKIE_DOMAIN` for staging host |
| Assets | Private storage / ImageKit as prod |
| HTTPS + access control | Vercel preview protection or basic auth |
| `robots` / noindex | staging `NOINDEX` on authenticated routes; block indexing on staging host |

**Deploy:** explicit PO approval only (doc **31**).

---

## 10. Regression (§11)

| Command | Result |
|---------|--------|
| `npm run check` | **160/160** (after staging-prep edits) |
| `npx next build` | **PASS** |
| Playwright P5-007 consent | **PASS** |
| Playwright phase21 workspace | **PASS** |
| Auth state | `playwright/.auth/` (gitignored); `QA_BASE_URL=http://127.0.0.1:3101` for storage writer |

Server: `npx next start -p 3101 -H 127.0.0.1` left running on clean `.next`.

---

## 11. Changed files (this pass)

- `src/components/analytics/AnalyticsScripts.tsx` — mobile consent position  
- `src/components/store/StoreLayoutClient.tsx` — nested main fix  
- `scripts/qa-phase4-prepare-fixtures.mjs` — enrollment upsert for student A  
- `scripts/qa-unpublish-razorpay-test-catalog.mjs` — inventory / local draft apply  
- `scripts/qa-staging-prep-http-verify.mjs` — HTTP staging checks  
- `scripts/qa-staging-prep-verify.mjs` — browser checks (optional; needs `npx playwright install`)  
- `e2e/phase5-final-regression.spec.ts` — P5-007 hero overlap @ 812px  
- `docs/audits/student-buyer-flow/35-*.md`, `qa-evidence/staging-prep/*`  
- Updates: docs **30**, **33**, **34** (cross-refs)

---

## 12. Remaining blockers before production

1. **PO approve** catalog unpublish on staging/production DB (`--apply` or admin CMS → DRAFT).  
2. **Gate D** — Razorpay test-mode E2E on staging.  
3. **Gate E** — register / forgot-password with mail sink.  
4. **Gate F** — GTM consent on staging URL (accept/decline/persistence).  
5. **Admin** — founder LinkedIn → `company/veyomint` on live team row (seed updated; PO confirmed).  
6. **PO sign-off** on doc **30**.

---

## Final recommendation

**READY FOR CONTROLLED STAGING DEPLOYMENT** — ship current tree to an isolated staging stack, run Gates D/E/F and approved catalog unpublish, then seek **STAGING VERIFIED — READY FOR PRODUCTION APPROVAL**.

---

## 13. Verified RC baseline (frozen scope)

Independent production-mode acceptance on **`http://127.0.0.1:3101`** (doc **34**, `qa-evidence/rc-3101/rc-3101-results.json`), plus staging-prep fixes in this tree:

| Check | Result |
|-------|--------|
| `npm run check` | **160/160** |
| `npx next build` | **PASS** |
| Phase 5 Playwright | **83 pass**, **1 skip** (consent automation guard) |
| Responsive overflow matrix | **77/77** |
| Public routes (6) | **PASS** |
| Authenticated routes (7) | **PASS** (historical rc-3101: nested main on `/store/account` — **fixed** in source; workspace redirect — **fixture fixed**) |
| Unauth redirects (5) | **PASS** |
| Chunk / hydration / page / unexpected network errors | **0** |
| Static MIME anomalies | **0** |
| Logo preload warnings | **0** |

**Post-fix re-verify on staging (targeted only):** nested `<main>`, consent @375×812, enrolled workspace — not a full audit repeat.

---

## 14. Staging deployment plan (await PO approval)

**PO controlled staging approval:** 2027-01-02 (isolated staging only; production **not** approved).

**Execution record:** doc **36** — **STAGING BLOCKED** (no Vercel/Neon staging URL; commit/push/credentials pending). Local non-prod DB: catalog **DRAFT**, founder LinkedIn CMS, migration `0010` applied.

**No cloud deploy in agent pass.** Execute §14 after DevOps provisions staging + approves commit/push.

### 14.1 Architecture (from repository facts)

| Layer | Documented in repo | Staging requirement |
|-------|-------------------|---------------------|
| App runtime | Next.js App Router; `vercel.json` → `buildCommand`: `npm run vercel-build` | Same build pipeline on an **isolated staging target** (documented path: **Vercel** project or Preview; alternative: any Node 20+ host running `npm run vercel-build` + `next start`) |
| Database | PostgreSQL via Prisma; `DATABASE_URL` + `DIRECT_URL` | **Separate database** — no production connection string on staging |
| Object storage | ImageKit vars in `.env.example` (optional) | Staging keys or disabled; no production private keys |
| DNS / TLS | `docs/13` lists Hostinger → Vercel for production | Staging hostname with **HTTPS** (platform-managed cert or reverse proxy) |
| Cron | `vercel.json` crons: outbox + payment reconcile | Staging `CRON_SECRET` + scheduled hits to staging base URL only |
| Rollback | Doc **31**: promote previous deployment; DB snapshot before migrate | Snapshot/branch **before** first staging `migrate deploy`; rollback = redeploy prior artifact + DB restore only if migration failed |

### 14.2 Staging environment variables (names only — no values)

Set per target host. Full matrix: `docs/13-ENVIRONMENT-DEPLOYMENT-AND-RUNBOOK.md`, `.env.example`.

**Required**

- `NODE_ENV`
- `NEXT_PUBLIC_APP_URL` — staging origin (e.g. `https://staging.example.com`)
- `NEXT_PUBLIC_SITE_URL` — same staging origin for canonicals
- `DATABASE_URL`, `DIRECT_URL`
- `AUTH_SECRET` — **distinct from production**
- `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` — **`rzp_test_*` only on staging**
- `RAZORPAY_WEBHOOK_SECRET` — Razorpay **test** webhook endpoint → `https://<staging>/api/webhooks/razorpay`
- `CRON_SECRET`

**Payments / analytics (staging)**

- `NEXT_PUBLIC_GTM_ID` — staging or shared container per PO; required for **Gate F**
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` — leave empty if using GTM only

**Auth / SSO (if subdomain)**

- `AUTH_COOKIE_DOMAIN` — staging parent domain (e.g. `.staging.example.com`), unset for single-host preview

**Optional (match prod capability)**

- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_ID`
- `NEXT_PUBLIC_IMAGEKIT_*`, `IMAGEKIT_PRIVATE_KEY`
- `ADMIN_ALERT_EMAILS`
- `SEED_DEV_ROLE_USERS` — only if PO approves QA users on staging (`docs/15-LOCAL-DEV-ROLE-CREDENTIALS.md`)

**Never commit:** any secret values; use host secret store only.

### 14.3 Access control & indexing

- Restrict staging UI: Vercel Deployment Protection, IP allowlist, or basic auth at edge — **PO/DevOps**
- `robots.txt` / `noindex`: authenticated routes already use `NOINDEX_ROBOTS`; add staging-wide disallow or `X-Robots-Tag` at edge for the staging hostname
- No real customer PII; seed or disposable QA accounts only

### 14.4 Deploy procedure (staging)

1. **Backup:** database snapshot/branch (provider-native).
2. **Approve** git revision (RC tree per doc **33**).
3. Configure staging env vars (§14.2).
4. Run build: `npm run vercel-build` (`prisma generate` → `migrate deploy` → conditional seed → `next build`).
5. Point Razorpay **test** dashboard webhook to staging URL; verify secret matches `RAZORPAY_WEBHOOK_SECRET`.
6. Smoke: `QA_BASE_URL=https://<staging> npm run qa:smoke` (from `docs/13`).
7. Run Gates **D → E → F** (§15–17 below).
8. **After PO approval:** catalog unpublish on **staging DB** (Admin → course/asset **DRAFT** or `scripts/qa-unpublish-razorpay-test-catalog.mjs --apply` on **non-production** URL guard only).
9. PO records sign-off on doc **30**; production cutover is a **separate** approved step (doc **31**).

### 14.5 Rollback (staging)

1. Promote/redeploy previous green deployment (same as doc **31**).
2. If bad migration: restore DB snapshot taken in step 1; do not replay webhooks blindly.

---

## 15. Gate D — Staging payment verification playbook

**Prerequisites:** `rzp_test_*` keys; webhook tunnel or public staging URL; disposable test user.

**No real payments.** Use Razorpay test UPI/card per dashboard docs.

| # | Scenario | Pass criteria |
|---|----------|----------------|
| D1 | Academy checkout — success | `Order`/`StoreOrder` → PAID; signature verify; enrollment **ACTIVE** |
| D2 | Store checkout — success | PAID; `asset_licenses` row; download API 302/200 for owner |
| D3 | User cancel / failed payment | No entitlement; order remains non-PAID |
| D4 | Client verify endpoint | Invalid signature rejected |
| D5 | Webhook `payment.captured` | Idempotent; duplicate event does not double-grant |
| D6 | Billing artifacts | Invoice/receipt rows consistent with `total_amount_minor` |
| D7 | Invalid webhook | 401 on bad `x-razorpay-signature` |

Reference steps: `docs/30-PAYMENT-LIVE-TEST-SCENARIOS.md` (use **test** keys; ignore live ₹1 sections on staging).

**Status:** **NOT RUN** — blocked until staging URL + test credentials.

---

## 16. Gate E — Staging auth onboarding playbook

**Prerequisites:** Resend (or mail sink) with verified from-domain **or** PO-approved capture inbox; disposable addresses only.

| # | Scenario | Pass criteria |
|---|----------|----------------|
| E1 | Register valid account | User row; verification email enqueued/sent |
| E2 | Duplicate email | Safe rejection; no leak |
| E3 | Validation errors | Zod messages; no 500 |
| E4 | Verify email → login | Session; dashboard reachable |
| E5 | Forgot password | Reset mail; token works once |
| E6 | Expired/invalid reset token | Rejected |
| E7 | Password reset | New password works; old password fails |

Respect existing rate limits. **Status:** **NOT RUN** on staging.

---

## 17. Gate F — Staging consent playbook

**Prerequisites:** `NEXT_PUBLIC_GTM_ID` set on staging build.

| # | Check |
|---|--------|
| F1 | Banner visible with unknown consent on `/academy` |
| F2 | **375×812** — hero `h1`, eyebrow, primary CTAs not obscured (local fix: bottom anchor — evidence in `qa-evidence/staging-prep/`) |
| F3 | 320, 390, desktop — readable; no horizontal overflow |
| F4 | Accept → GTM loads; Decline → no GTM |
| F5 | Reload — choice persisted (`veyomint_analytics_consent`) |
| F6 | Print — banner hidden (`print:hidden`) |

**Status:** **PARTIAL** (local P5-007) — **staging sign-off pending**.

---

## 18. Unresolved blockers (production cutover)

| ID | Blocker | Owner |
|----|---------|-------|
| BLK-01 | PO approve staging deploy | **Done (2027-01-02)** — cloud provision pending |
| BLK-02 | Separate staging DB + env secrets | DevOps |
| BLK-03 | Gate D test-mode E2E | Eng/QA |
| BLK-04 | Gate E mail E2E | Eng/QA |
| BLK-05 | Gate F on staging hostname | QA |
| BLK-06 | Catalog unpublish (`razorpay-live-test-1-inr`) — **after approval**, staging then prod | Product + Admin |
| BLK-07 | Founder LinkedIn CMS → `company/veyomint` on live DB | Admin |
| BLK-08 | PO sign doc **30** | Product |