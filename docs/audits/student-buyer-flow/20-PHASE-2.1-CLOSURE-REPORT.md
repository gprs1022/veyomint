# 20 — Phase 2.1 Closure Report

**Date:** 2027-01-01

---

## Reconciliation of report 16 (inaccuracy)

Report **16** claimed Academy workspace layouts existed. **Antigravity phase15-2** proved `hasAuthWorkspace: false` on S01–S03 because:

- `src/app/academy/dashboard/layout.tsx` and `billing/layout.tsx` were **missing** after a prior `git checkout` restored tracked academy routes without untracked layout files.
- CSS-only `data-auth-workspace` rules never applied without `AuthenticatedWorkspaceFrame` rendering the attribute.

**Root cause:** Layout files were implemented then lost from the working tree; not replaced by an alternate architecture.

---

## TASK-P21-001 — Academy unified workspace ✅

**Created:**

- `src/app/academy/dashboard/layout.tsx`
- `src/app/academy/billing/layout.tsx`

Both wrap children in existing `AuthenticatedWorkspaceFrame` + `AccountShell` (same as account/store).

**Adjusted:** Dashboard, course workspace, and billing content wrappers changed from `<main>` to `<div>` so the frame exposes a **single** document landmark.

**Preserved:** Public `/academy`, `/academy/courses/*`, checkout; parent `academy/layout.tsx` marketing chrome; `body:has([data-auth-workspace])` hide rules.

**Runtime verification:** **NOT RUN** in this pass (no live browser). Expect `hasAuthWorkspace: true` and sidebar on S01–S03 on re-QA.

---

## TASK-P21-002 — Hydration (NEW-QA-005) ✅ (code fix; browser re-QA NOT RUN)

**Evidence considered:** phase15-2 hydration on S02 only; consent `consentReady` insufficient alone.

**Root causes addressed:**

1. **Invalid nested `<main>`** — workspace frame `main` + page `main` (invalid HTML; React hydration warnings).
2. **`StudentWorkspaceInteractive`** — heavy client state (checkboxes, forms) SSR’d then hydrated; loaded via `next/dynamic` with `ssr: false` on the course workspace page only (not whole route).

**Not used:** global `suppressHydrationWarning`, full-page SSR off, consent-only assumption.

**Acceptance:** Re-test S02 with 5+ hard reloads in clean context — **pending** independent QA.

---

## TASK-P21-003 — Orders / Downloads ✅ (procedure only)

Redirects unchanged and correct:

- `/account/orders` → `/store/account?section=orders`
- `/account/downloads` → `/store/account?section=downloads`

**Updated QA procedure** (see `13-FINAL-QA-AND-REGRESSION-CHECKLIST.md`): assert `waitForURL` with `section` query, heading `My orders` / `Downloads & licenses`, and `aria-current` on sidebar.

**Code change:** None (no defect reproduced).

---

## TASK-P21-004 — Academy hero CTAs ✅

**File:** `AcademyStudioHero.tsx` — replaced `grid grid-cols-2` at mobile with `flex-col` + `w-full` buttons below `sm` breakpoint.

**Browser screenshots:** NOT RUN locally.

---

## TASK-P21-005 — Test count ✅

| Milestone | Tests |
|-----------|------:|
| Pre–Phase 2.1 baseline | 137 |
| After Phase 2 (consolidated `account-shell-nav` to 4 cases) | 136 |
| Phase 2.1 (restored 2 nav cases + `academy-workspace-layout.test.ts`) | **139** |

**136→137:** Two `account-shell-nav` cases restored (profile/settings + redirect pathnames).  
**+1:** `academy-workspace-layout.test.ts` guards missing layouts regression.

No payment/enrollment coverage removed.

---

## TASK-P21-006 — Build ❌ BLOCKED

`npx prisma generate` / `npm run build` → **EPERM** renaming `node_modules\.prisma\client\query_engine-windows.dll.node`.

**Safe remediation attempted:** `prisma generate` only (same error).  
**Likely cause:** Engine DLL locked by running Node/Next/dev process on Windows.  
**Not done:** Kill unrelated user processes.

---

## Billing print

**Added print CSS:** hide workspace `aside`, pillar nav, account nav, and compact footer when printing billing (`globals.css`).

**Re-verification:** NOT RUN (no Playwright print in this pass). phase15-2 print pass remains valid for consent + billing body.

---

## Changed files (Phase 2.1)

| File | Change |
|------|--------|
| `src/app/academy/dashboard/layout.tsx` | **Created** |
| `src/app/academy/billing/layout.tsx` | **Created** |
| `src/app/academy/dashboard/page.tsx` | `main` → `div` |
| `src/app/academy/dashboard/[courseSlug]/page.tsx` | `main` → `div`; dynamic interactive |
| `src/app/academy/billing/page.tsx` | `main` → `div` |
| `src/app/globals.css` | Print: hide workspace chrome |
| `src/components/academy/AcademyStudioHero.tsx` | Mobile CTA layout |
| `tests/account-shell-nav.test.ts` | Restored cases |
| `tests/academy-workspace-layout.test.ts` | **Created** |

---

## Automated results

| Command | Result |
|---------|--------|
| `npm test` | **PASSED** — 36 files, **139** tests |
| `npm run check` | **PASSED** |
| `npm run build` | **BLOCKED** (Prisma EPERM) |

---

## Evidence paths

- `docs/audits/student-buyer-flow/qa-evidence/phase21/phase21-automated-results.json`
- Prior: `qa-evidence/phase15-2/` (unchanged)

---

## Remaining blockers / NOT RUN

- Independent browser QA on S01–S03 workspace + hydration after fix
- Orders/downloads Playwright with URL + heading assertions
- Production build on Windows until Prisma EPERM resolved
- Populated billing print pagination; license download execution; password change (unchanged from report 15)

---

## Status

**PHASE 2.1 IMPLEMENTED — REMAINING BLOCKERS DOCUMENTED**

(Independent browser + production build verification required before “complete”.)