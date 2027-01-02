# 11 — Final Implementation Plan

**Status:** Phase 1 **implemented** 2027-01-01 (PO-approved TASK-P1-001–003). Phases 2–5 await approval. Report: [14-PHASE-1-IMPLEMENTATION-REPORT.md](./14-PHASE-1-IMPLEMENTATION-REPORT.md).

Phases follow [10-FINAL-AUDIT-RECONCILIATION.md](./10-FINAL-AUDIT-RECONCILIATION.md). Dependencies: Phase 1 before QA-heavy Phase 5; Phase 2 can parallel Phase 3 after Phase 1 merge.

---

## Phase 1 — Confirmed core defects

### TASK-P1-001 — Temporal upcoming-class filter

| Field | Value |
|-------|-------|
| **Gap IDs** | GAP-SB-001 |
| **Requirements** | C03, C04, C05, B11 |
| **Current** | Upcoming = `status ∈ {SCHEDULED, LIVE}` only |
| **Expected** | Upcoming excludes sessions whose end time &lt; now (Asia/Kolkata); LIVE stays; `COMPLETED`/`CANCELLED` unchanged in DB |
| **Evidence** | `src/app/academy/dashboard/[courseSlug]/page.tsx` L64–67; `academy.repo.ts` L322–329 |
| **Files** | `[courseSlug]/page.tsx` and/or `academy.repo.ts` (shared helper `partitionClassSessions`) |
| **Reuse** | `formatSessionDate` IST pattern already on page |
| **Minimal change** | Filter function with `endsAt = startsAt + durationMinutes` |
| **Out of scope** | Auto `COMPLETED` admin updates; new cron |
| **Dependencies** | None |
| **Effort** | Small |
| **Regression** | Recorded section; LIVE join links |
| **Acceptance** | Past-dated `SCHEDULED` not under Upcoming |
| **Automated tests** | Vitest unit test for partition helper |
| **Manual QA** | Workspace with backdated session |
| **Review decision** | Approved (PO 2027-01-01) |
| **Approval / Implementation** | Approved / **Complete** |

### TASK-P1-002 — Billing print stylesheet

| Field | Value |
|-------|-------|
| **Gap IDs** | GAP-SB-002 |
| **Requirements** | D08, D09, D10, D11 (partial) |
| **Current** | `PrintReceiptButton.tsx` → `window.print()`; site chrome prints |
| **Expected** | Print shows billing content only; readable contrast; button hidden |
| **Evidence** | `src/components/academy/PrintReceiptButton.tsx`; `academy/layout.tsx`; no `@media print` in `globals.css` |
| **Files** | `src/app/globals.css` or `src/app/academy/billing/print.css`; optional `className` on `main` in `billing/page.tsx` |
| **Reuse** | Existing `print:hidden` on button |
| **Minimal change** | `@media print { header, footer, .page-backdrop { display: none } }` + billing light background |
| **Out of scope** | Public site print; PDF library |
| **Dependencies** | None |
| **Effort** | Small–Medium |
| **Regression** | Screen UI unchanged |
| **Acceptance** | Print preview: no `SiteHeader`/`SiteFooter` |
| **Automated tests** | None required; optional Playwright print PDF snapshot |
| **Manual QA** | Chrome/Edge print preview S03 — **NOT RUN** |
| **Review decision** | Approved (PO 2027-01-01) |
| **Approval / Implementation** | Approved / **Complete (runtime print NOT RUN)** |

### TASK-P1-003 — Account sidebar active state

| Field | Value |
|-------|-------|
| **Gap IDs** | GAP-SB-003 |
| **Requirements** | A03, G06 |
| **Current** | `/account` active for all `/account/*` |
| **Expected** | Only Overview active on `/account` exact |
| **Evidence** | `AccountShell.tsx` L50–52 |
| **Files** | `src/components/account/AccountShell.tsx` |
| **Reuse** | Existing `NAV_ACTIVE` / `NAV_LINK` |
| **Minimal change** | Separate `overviewNavClass()` with `activePath === "/account"` |
| **Out of scope** | Academy header active states |
| **Effort** | Small |
| **Acceptance** | `/account/profile` → only My profile active |
| **Automated tests** | Vitest or RTL for `navClass` logic extraction |
| **Manual QA** | Profile + Settings routes — optional browser spot-check |
| **Review decision** | Approved (PO 2027-01-01) |
| **Approval / Implementation** | Approved / **Complete** |

---

## Phase 2 — Unified account experience

### TASK-P2-001 — Settings merge + remove placeholders

**Gaps:** GAP-SB-006, GAP-SB-007 | **Req:** E17, G07, G09  
**Files:** `account/settings/page.tsx` → redirect to profile **or** inline links only; remove Coming Soon cards.  
**Reuse:** `AccountProfileClient`. **Effort:** Small. **Out of scope:** Notifications product.

### TASK-P2-002 — Authenticated tri-navigation

**Gap:** GAP-SB-009 | **Req:** A01, A02, A04, A06  
**Files:** `SiteHeader.tsx` and/or `StoreLayoutClient.tsx`; optional compact auth footer token in `globals.css`.  
**Reuse:** Existing session in header. **Out of scope:** Replacing marketing Academy layout. **Effort:** Medium.

### TASK-P2-003 — Orders/Downloads nav clarity

**Gap:** GAP-SB-010 | **Req:** F09, G10  
**Current:** Sidebar “My orders” + “Downloads” → same `/store/account` (licenses only).  
**Minimal:** Rename labels to “Store purchases & downloads” + single nav item **or** split visual sections on `store/account/page.tsx` (licenses vs future order list placeholder text).  
**Out of scope:** New order API duplicate. **Effort:** Small.

---

## Phase 3 — Student learning experience

### TASK-P3-001 — Attendance empty copy (GAP-SB-005, C08)

**File:** `StudentWorkspaceInteractive.tsx`. **Effort:** Small.

### TASK-P3-002 — Dashboard progress + next class (GAP-SB-012, B09–B11)

**Files:** `academy/dashboard/page.tsx`, `academy.repo.ts` (extend overview query).  
**Reuse:** `lessonProgress`, `classSession` patterns from workspace.  
**Out of scope:** Lesson player; B10 resume only if `lessonProgress` last lesson exists. **Effort:** Medium.

### TASK-P3-003 — Reduce dashboard email prominence (GAP-SB-013, B02)

**File:** `dashboard/page.tsx` L65–67. **Effort:** Small.

### TASK-P3-004 — Image a11y (GAP-SB-014, I13) — conditional

**Only if** SR audit finds gap. Optional `alt=""` + `aria-hidden` on thumb if link name suffices. **Effort:** Small. **Decision:** Pending Review (may skip).

---

## Phase 4 — Billing and security usability

### TASK-P4-001 — Billing explainer copy (GAP-SB-004, D03)

**File:** `billing/page.tsx`. **Effort:** Small.

### TASK-P4-002 — Per-row print (GAP-SB-011, D06–D07)

**Files:** `billing/page.tsx`, small client button or `?orderId=` print route with auth.  
**Must:** `requireUser` + ownership. **No PDF dep.** **Effort:** Medium.

### TASK-P4-003 — Password UX (GAP-SB-015, E14–E15)

**File:** `StudentProfileClient.tsx`. Toggle + confirm field; server rules unchanged. **Effort:** Small.

---

## Phase 5 — Regression and production readiness

### TASK-P5-001 — Vitest expansion

Workspace partition test; nav active helper; keep `academy-workspace.test.ts` passing.

### TASK-P5-002 — Playwright student/buyer flows (J16)

Login fixture → dashboard → workspace → billing print; store account download (mock/seeding).

### TASK-P5-003 — Full project check

`npm run check` (per `package.json`); `next build` in CI.

### TASK-P5-004 — Responsive + a11y (GAP-SB-017, I01–I05)

Manual/viewport matrix; axe on S04/S06.

### TASK-P5-005 — Payment/enrollment/license regression

Run `tests/billing.test.ts`, `tests/store.test.ts`; no logic changes in Phase 1–4 without approval.

---

## Phase order rationale

| Change | Reason |
|--------|--------|
| Phase 1 first | Fixes misleading schedule + nav + print — low risk, high trust |
| Phase 2 before heavy S01 data | Nav clarity before new dashboard fields |
| GAP-SB-016 removed | Deferred per reconciliation |
| Phase 5 last | Depends on fixtures for auth flows |

## Affected files summary (estimated)

| Phase | Primary paths |
|-------|----------------|
| 1 | `dashboard/[courseSlug]/page.tsx`, `academy.repo.ts`, `globals.css`, `PrintReceiptButton.tsx`, `AccountShell.tsx` |
| 2 | `account/settings/page.tsx`, `SiteHeader.tsx`, `AccountShell.tsx`, `store/account/page.tsx` |
| 3 | `academy/dashboard/page.tsx`, `academy.repo.ts`, `StudentWorkspaceInteractive.tsx` |
| 4 | `billing/page.tsx`, `StudentProfileClient.tsx` |
| 5 | `tests/**`, `e2e/**` |

## Regression risks (global)

- Class partition: wrong timezone → wrong upcoming list.
- Print CSS: accidental global hide of headers on non-billing pages (scope selectors).
- Dashboard overview query: N+1 or slow — use bounded queries like workspace.