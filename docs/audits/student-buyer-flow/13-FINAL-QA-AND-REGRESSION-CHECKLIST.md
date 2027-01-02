# 13 — Final QA and Regression Checklist

**Do not claim PASS without execution.** Mark evidence: log file, screenshot path, CI URL.

## Prerequisites

| Prerequisite | Status |
|--------------|--------|
| Local `.env` with `DATABASE_URL` | Required for full Vitest/seed |
| Test user: student enrolled | **Local seed** + `QA-P4-*` fixtures (`scripts/qa-phase4-prepare-fixtures.mjs`) |
| Test user: buyer with PAID license | **Local fixture** `QA-P4-LIC-BUYER-01` (report 27) |
| Playwright `npx playwright install` | If running e2e |

## Automated baseline (Phase 1 post-implementation 2027-01-01)

| ID | Command | Expected | Result |
|----|---------|----------|--------|
| AUTO-01 | `npm test` | All pass | **PASSED** (139 tests, 36 files — Phase 2.1) |
| AUTO-01b | `tests/class-session-upcoming.test.ts`, `tests/account-shell-nav.test.ts` | Pass | **PASSED** (15 new) |
| AUTO-01c | `tests/academy-workspace.test.ts`, `account-marketplace-visibility`, `post-login` | Pass | **PASSED** (11) |
| AUTO-02 | `npm run check` | tsc+lint+vitest | **PASSED** (6 pre-existing ESLint warnings, 0 errors) |
| AUTO-03 | `npm run build` | Success | **BLOCKED** — Prisma `EPERM` rename on Windows (`query_engine-windows.dll.node`) |
| AUTO-04 | `npm run test:e2e` | Per `e2e/smoke.spec.ts` | **NOT RUN** |

## Phase 1 regression (post-implementation)

| ID | Scenario | Steps | Expected | Priority | Result |
|----|----------|-------|----------|----------|--------|
| P1-01 | Upcoming filter | Open workspace with past `SCHEDULED` session | Not in Upcoming | P0 | **NOT RUN** (unit logic PASSED) |
| P1-02 | LIVE session | Session LIVE or in window | Shows upcoming/live | P0 | **PASSED** (Vitest) |
| P1-03 | Recorded | `COMPLETED` session | In Recorded only | P1 | **NOT RUN** |
| P1-04 | Print billing | `/academy/billing` → Print | No header/footer | P0 | **PASS** (P4F-09) |
| P1-05 | Nav active | `/account/profile` | Only My profile active | P0 | **PASSED** (Vitest) |
| P1-06 | Overview | `/account` | Only Overview active | P1 | **PASSED** (Vitest) |

## Phase 2.1 — Orders / Downloads navigation (Playwright)

Use **`waitForURL`** / **`expect(page).toHaveURL`** with final query string; do not stop at `domcontentloaded` on redirect routes.

| ID | Steps | Assert | Priority |
|----|-------|--------|----------|
| P21-O1 | Goto `/account/orders` | URL `/store/account?section=orders`; heading **My orders**; sidebar **My orders** `aria-current="page"` | P0 |
| P21-O2 | Goto `/account/downloads` | URL `?section=downloads` (or default downloads section); heading **Downloads & licenses** | P0 |
| P21-O3 | Sidebar **My orders** click | Same as P21-O1 | P1 |
| P21-O4 | Invalid `?section=foo` | Defaults to downloads section (not orders) | P2 |
| P21-O5 | Browser back/refresh on each section | Section + nav stable | P2 |

## Phase 2–4 functional

| ID | Scenario | Expected | Priority |
|----|----------|----------|----------|
| P2-01 | Settings route | No Coming Soon; reaches security | P1 |
| P2-02 | Tri-nav | Academy/Store/Account from all auth pillars | P2 |
| P2-03 | Sidebar labels | Match `/store/account` content | P2 |
| P3-01 | Dashboard stats | Progress % when enrolled | P2 |
| P3-02 | Next class | Nearest future session on dashboard | P2 |
| P4-01 | Billing copy | Invoices vs receipts explained | P3 |
| P4-02 | Row print | Only own documents | P1 |
| P4-03 | Password | Confirm + visibility; revoke sessions works | P2 |

## Phase 4 final — local fixtures (`QA-P4-*`, 2027-01-01)

Report: [27-PHASE-4-FINAL-SECURITY-AND-BILLING-QA.md](./27-PHASE-4-FINAL-SECURITY-AND-BILLING-QA.md). Evidence: `qa-evidence/phase4-fixtures/`.

| ID | Scenario | Expected | Result | Evidence |
|----|----------|----------|--------|----------|
| P4F-01 | Cross-user invoice | 404/not-found UI for other user | **PASS** | Playwright 9/9 |
| P4F-02 | Cross-user receipt | No receipt body for other user | **PASS** | Playwright |
| P4F-03 | Populated billing + totals | 7 invoice rows + receipt row | **PASS** | billing-summary-screen.png |
| P4F-04 | Invoice A4 PDF | ~1 page | **PASS** | invoice-a4.pdf |
| P4F-05 | Receipt A4 PDF | ~1 page | **PASS** | receipt-a4.pdf |
| P4F-06 | Billing summary PDF | **2** pages | **PASS** | billing-summary-multipage.pdf |
| P4F-07 | Store download IDOR | 403/404 for other user license | **PASS** | Playwright |
| P4F-08 | Password rotate + session revoke | Old password fails; other session 401 | **PASS** | disposable `qa-password-rotate@` |
| P4F-09 | Print billing (nav hidden) | P1-04 | **PASS** | phase4-fixture + prior phase4-verify |
| P4F-10 | Full responsive matrix | 320–1920 | **PASS** | Phase 5 — report 28 |

## Security / authorization (no destructive prod)

| ID | Check | Method | Expected | Result |
|----|-------|--------|----------|--------|
| SEC-01 | Unauth dashboard | GET `/academy/dashboard` | Redirect login | NOT RUN |
| SEC-02 | Unenrolled workspace | GET workspace slug | 403/redirect | NOT RUN |
| SEC-03 | Download IDOR | GET `/api/store/download/{other}` | 403 | **PASS** (P4F-07) |
| SEC-04 | Billing data | API/page other userId | Not visible | **PASS** (P4F-01/02) |
| SEC-05 | Workspace gating | Vitest `academy-workspace.test.ts` | PASS | **PASS** |

## Flows (manual / Playwright when fixtures exist)

| ID | Flow | Priority |
|----|------|----------|
| FLOW-S | Login → dashboard → course → lesson toggle → billing | P0 |
| FLOW-B | Login → store account → download (fixture) | P0 |
| FLOW-C | Login → account → profile → password change (staging only) | P1 |

## Phase 5 regression (2027-01-02)

| ID | Command / artifact | Result |
|----|-------------------|--------|
| P5-AUTO | `npm run check` | **160/160 PASS** |
| P5-BUILD | `npx next build` | **PASS** |
| P5-E2E | `playwright.phase5.config.ts` | **83/84 PASS**, 1 skip (consent DOM) |
| P5-DL | Owned store download API | **PASS** |
| P5-POLISH | Consent CSS + logo priority | **Merged** — manual GTM check REL-02 |

## Responsive (GAP-SB-017) — closed Phase 5

| Viewport | Coverage | Result |
|----------|----------|--------|
| 320–1920px | 11 auth routes + 3 public | **PASS** (document overflow) |

## Print preview evidence

| ID | Browser | Page | Capture |
|----|---------|------|---------|
| PRINT-01 | Chrome | `/academy/billing` | PDF/screenshot without nav |

## Payment / enrollment (no new payments in QA)

| ID | Test | Command |
|----|------|---------|
| PAY-01 | Billing unit tests | `npm test -- tests/billing.test.ts` |
| PAY-02 | Store unit tests | `npm test -- tests/store.test.ts` |

## Sign-off

| Role | Name | Date | Phases approved |
|------|------|------|-------------------|
| Product owner | | | |
| Engineering | | | |