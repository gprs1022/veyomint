# 16 — Phase 1.5 & Phase 2 Implementation Report

**Date:** 2027-01-01  
**Baseline:** `npm test` **137/137** → post-change **136/136** (`npm run check` **PASSED**)

---

## Phase 1.5 (runtime QA remediation)

| Task | Finding | Change | Verification |
|------|---------|--------|--------------|
| TASK-P15-001 | NEW-QA-001 | `analytics-consent-banner` + `print:hidden`; `consentReady` gate; print CSS hide | **NOT RUN** (Playwright print); code + CSS review |
| TASK-P15-002 | NEW-QA-004 | Support form `label` + `id` in `StudentWorkspaceInteractive` | **PASSED** (static) |
| TASK-P15-003 | NEW-QA-005 | Defer consent UI until after `localStorage` read (`consentReady`) — avoids SSR/client mismatch on banner | **NOT RUN** (browser re-QA) |

## Phase 2 (unified workspace)

| Gap / task | Summary |
|------------|---------|
| GAP-SB-006/007 | Settings: password + sign-in prefs + `StudentProfileClient`; removed Coming Soon; profile = personal details only |
| GAP-SB-009 | `AccountShell` workspace nav + `AuthenticatedPillarNav`; `AuthenticatedWorkspaceFrame` on academy dashboard/billing + store account; marketing chrome hidden via `data-auth-workspace` CSS; compact footer |
| GAP-SB-010 | `/account/orders` → `?section=orders`; downloads → `?section=downloads`; `getBuyerStoreOrders` + split store hub UI |
| NEW-QA-002 | Store account `overflow-x-hidden`, `min-w-0`, `break-all` on license codes |
| NEW-QA-003 | `htmlFor`/`id` on `AccountProfileClient` + password fields in `StudentProfileClient` |

## Conditional (investigation only — no code change)

| ID | Status |
|----|--------|
| NEW-QA-006 | Test product on `/store/shop` — needs PO/catalog decision |
| NEW-QA-007 | Academy marketing copy consistency — content/PO |
| NEW-QA-008 | Next image quality/SVG warnings — asset/config pass |

---

## Key files touched

- `AnalyticsScripts.tsx`, `globals.css`
- `AccountShell.tsx`, `AuthenticatedWorkspaceFrame.tsx`, `AuthenticatedPillarNav.tsx`, `AuthenticatedCompactFooter.tsx`
- `account-shell-nav.ts`, `account/layout.tsx`, `account/settings/page.tsx`, `AccountProfileClient.tsx`
- `academy/dashboard/layout.tsx`, `academy/billing/layout.tsx`, billing + workspace pages
- `store/StoreLayoutClient.tsx`, `store/account/layout.tsx`, `store/account/page.tsx`, `store.repo.ts`
- `StudentWorkspaceInteractive.tsx`, `StudentProfileClient.tsx`
- `tests/account-shell-nav.test.ts`

## Build

`npm run build` — **NOT RUN** in this pass (historical Prisma EPERM on Windows).

## Regression

`npm run check` — **PASSED** (35 files, 136 tests).

---

**Phases 3–4 not implemented.**

---

**Reconciliation (2027-01-01):** This report incorrectly implied `academy/dashboard/layout.tsx` and `billing/layout.tsx` were present at Antigravity QA time. Those files were missing from the tree; see [20-PHASE-2.1-CLOSURE-REPORT.md](./20-PHASE-2.1-CLOSURE-REPORT.md).