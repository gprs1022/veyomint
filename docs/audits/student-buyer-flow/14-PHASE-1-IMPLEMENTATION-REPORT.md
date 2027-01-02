# 14 — Phase 1 Implementation Report

**Date:** 2027-01-01  
**Scope:** TASK-P1-001, TASK-P1-002, TASK-P1-003 (GAP-SB-001, GAP-SB-002, GAP-SB-003)  
**Product owner approval:** Phase 1 gaps approved in implementation brief (2027-01-01).

---

## Approved scope

| Task | Gap | Status |
|------|-----|--------|
| TASK-P1-001 | GAP-SB-001 | Complete |
| TASK-P1-002 | GAP-SB-002 | Complete (browser print **NOT RUN**) |
| TASK-P1-003 | GAP-SB-003 | Complete |

**Out of scope (unchanged):** Phases 2–5; payment/enrollment/license/auth policy; DB migrations; manual lesson rules; orders/downloads redirects; per-row billing downloads (GAP-SB-011).

---

## Baseline test results (pre-change)

| Command | Result |
|---------|--------|
| `npm test` | **PASSED** — 122 tests / 33 files |
| `npm run check` | Not run before edit (ran post-implementation) |

---

## Root causes (confirmed)

1. **GAP-SB-001:** `[courseSlug]/page.tsx` filtered `classSessions` by `status === SCHEDULED \|\| LIVE` with no `startsAt` / duration window.
2. **GAP-SB-002:** `PrintReceiptButton` called `window.print()`; Academy layout always rendered sticky header, footer, and `PageBackdrop`; no billing-scoped `@media print` rules.
3. **GAP-SB-003:** `AccountShell.navClass` used `activePath.startsWith("/account/")` for Overview, so child routes highlighted Overview and the child link together.

---

## Implementation details

### TASK-P1-001 — Upcoming class filtering

- **Module:** `src/modules/academy/class-session-upcoming.ts`
  - `classSessionEndsAt(startsAt + durationMinutes)`
  - `isUpcomingClassSession`: `SCHEDULED`/`LIVE` only while `endsAt > now`; excludes `COMPLETED`/`CANCELLED`; stale `LIVE` hidden when window ended (DB status not mutated).
  - `filterUpcomingClassSessions`: filter + sort by `startsAt` ascending.
- **Page:** `src/app/academy/dashboard/[courseSlug]/page.tsx` — `filterUpcomingClassSessions(classSessions, new Date())`.
- **Empty state:** “No upcoming classes scheduled.”
- **Limitation:** No server job marks expired sessions `COMPLETED`; display-only exclusion per audit reconciliation.

### TASK-P1-002 — Billing print

- **`src/app/globals.css`:** `@media print` rules scoped with `body:has([data-academy-billing-print])` — hide `.site-header`, `footer`, `.page-backdrop`, `.billing-screen-only`, `.print:hidden`; A4 margins; light text/background; `break-inside: avoid` on `.billing-print-record`.
- **`src/app/academy/billing/page.tsx`:** `data-academy-billing-print`, `academy-billing-print`, print-only brand line, `billing-print-record` on rows, back link marked `billing-screen-only`.
- **`PrintReceiptButton.tsx`:** unchanged (`print:hidden` retained).

### TASK-P1-003 — Account navigation

- **Module:** `src/modules/account/account-shell-nav.ts` — `isAccountNavItemActive`: exact `/account` for Overview; prefix match for nested hrefs.
- **`AccountShell.tsx`:** uses helper; `aria-current="page"` on primary nav links.

---

## Changed files

| File | Change |
|------|--------|
| `src/modules/academy/class-session-upcoming.ts` | **Added** |
| `src/modules/account/account-shell-nav.ts` | **Added** |
| `src/app/academy/dashboard/[courseSlug]/page.tsx` | Filter + empty copy |
| `src/app/academy/billing/page.tsx` | Print markers |
| `src/app/globals.css` | Billing print CSS |
| `src/components/account/AccountShell.tsx` | Nav active + aria-current |
| `tests/class-session-upcoming.test.ts` | **Added** (10 tests) |
| `tests/account-shell-nav.test.ts` | **Added** (5 tests) |

**Git diff (tracked src):** ~117 insertions across 4 files before new modules/tests.

---

## Tests added / updated

| Suite | Tests | Result |
|-------|------:|--------|
| `class-session-upcoming.test.ts` | 10 | PASSED |
| `account-shell-nav.test.ts` | 5 | PASSED |
| Full `npm test` | 137 | PASSED |
| `npm run check` | tsc + eslint + vitest | PASSED (6 existing warnings) |

---

## Acceptance criteria

| Criterion | Result |
|-----------|--------|
| Past `SCHEDULED` excluded from Upcoming | **PASSED** (Vitest) |
| Future `SCHEDULED` / in-window `LIVE` included | **PASSED** (Vitest) |
| Stale `LIVE` excluded without DB mutation | **PASSED** (Vitest) |
| Chronological order | **PASSED** (Vitest) |
| Print hides nav/footer/backdrop | **NOT RUN** (no authed print preview) |
| Readable print contrast | **NOT RUN** |
| Single active account nav item | **PASSED** (Vitest) |
| `aria-current` on active link | **Implemented** (manual a11y spot-check NOT RUN) |
| No schema / payment / enrollment changes | **PASSED** |

---

## Remaining limitations

- Stale `LIVE`/`SCHEDULED` rows remain in PostgreSQL; only hidden from Upcoming UI.
- Print pagination (D11) and multi-page layout not validated in a browser.
- Workspace UI with seeded past session not exercised end-to-end (P1-01 NOT RUN).

---

## Regression risks

| Area | Risk | Mitigation |
|------|------|------------|
| IST display | Unchanged `formatSessionDate` | No change to formatter |
| Join links | Still gated by `toSafeExternalUrl` | No change |
| `:has()` print scope | Older browsers | Billing-only; screen unchanged |
| Account redirects | `/account/orders` → store | Out of Phase 1; unit tests cover pathname logic pre-redirect |

---

## Verification matrix

| Check | Status |
|-------|--------|
| `npm run check` | **PASSED** |
| `npm run build` | **BLOCKED** — Windows Prisma EPERM on engine rename |
| Playwright e2e | **NOT RUN** |
| Print preview A4 | **NOT RUN** |
| Authenticated billing UI | **NOT RUN** |

---

## RTM delta (summary)

| Status | Before Phase 1 | After Phase 1 |
|--------|---------------:|--------------:|
| IMPLEMENTED | 60 | **65** |
| PARTIALLY IMPLEMENTED | 46 | **45** |
| MISSING | 7 | **6** |
| BUG CONFIRMED | 3 | **0** |

Updated rows: A03, G06, C03, C04, D10. C05 remains PARTIALLY (no auto-complete). D11 remains NOT VERIFIED.

---

## Confirmation

- No Phase 2–4 features implemented.
- No new npm dependencies.
- No commits, pushes, or production data changes in this task.
- Pre-existing modified docs outside `docs/audits/student-buyer-flow/` preserved untouched.

---

**Phase 1 complete — pending manual print preview and optional seeded workspace QA.**