# 04 — Evidence-Based Gap Register

**Reconciled:** 2027-01-01 — see [10-FINAL-AUDIT-RECONCILIATION.md](./10-FINAL-AUDIT-RECONCILIATION.md).

Confidence: **HIGH** = definitive code or reproduced logic; **MEDIUM** = strong code, no browser; **LOW** = screenshot-only without code corroboration.

**Bug row mapping:** Requirements A03 + G06 → single **GAP-SB-003**. Requirements C03 (+ C04, C05, B11) → **GAP-SB-001**.

---

## GAP-SB-001 {#gap-sb-001}

| Field | Value |
|-------|-------|
| **Requirement IDs** | C03, C04, C05, B11 |
| **Screen** | S02 Course workspace |
| **Title** | Past `SCHEDULED` sessions listed as “Upcoming Regular Classes” |
| **Classification** | BUG CONFIRMED |
| **Severity** | High |
| **Priority** | P1 |
| **Confidence** | HIGH |

**Expected:** Only future (or `LIVE`) sessions under Upcoming; past dates in Recorded or hidden.

**Actual:** `upcomingSessions` filters by `status === SCHEDULED || LIVE` only — no comparison to `startsAt` vs current time. Sessions that remain `SCHEDULED` after the calendar date still appear (matches OBS-001: 18 Dec 2026 shown on 1 Jan 2027).

**Evidence:**

- Filter: `src/app/academy/dashboard/[courseSlug]/page.tsx` lines 64–67.
- Backend returns all published sessions ordered by `startsAt`: `src/modules/academy/academy.repo.ts` lines 322–329.
- No automatic transition `SCHEDULED` → `COMPLETED` in student query path.

**Root cause:** Upcoming/past split is status-based, not time-based; admin may leave status as `SCHEDULED` after class ends.

**User impact:** Students open stale “upcoming” classes, misleading schedules and join buttons.

**Recommended fix (minimal):** In page or repo, `upcoming = SCHEDULED|LIVE where startsAt + duration >= now` (IST); optionally cron/admin job to mark past sessions `COMPLETED`.

**Affected files (verified):** `[courseSlug]/page.tsx`, optionally `academy.repo.ts`.

**Verification:** Seed session with `startsAt` in past + `SCHEDULED`; confirm it does not render under Upcoming.

**Phase 1 implementation (2027-01-01):** **Resolved** — `src/modules/academy/class-session-upcoming.ts`; `[courseSlug]/page.tsx` uses `filterUpcomingClassSessions(..., new Date())`. Empty copy: “No upcoming classes scheduled.” Vitest: `tests/class-session-upcoming.test.ts` (10 cases). Runtime workspace seed: NOT RUN.

---

## GAP-SB-002 {#gap-sb-002}

| Field | Value |
|-------|-------|
| **Requirement IDs** | D08, D09, D10, D11 |
| **Screen** | S03 |
| **Title** | Billing print uses full page chrome; no print stylesheet |
| **Classification** | PARTIALLY IMPLEMENTED |
| **Severity** | Medium |
| **Priority** | P1 |
| **Confidence** | HIGH |

**Expected:** Print/PDF hides nav, footer, decorative backdrop; readable contrast; minimal page breaks.

**Actual:** `PrintReceiptButton` calls `window.print()` (`PrintReceiptButton.tsx`). Only `print:hidden` on the button. Academy layout always renders `SiteHeader` + `SiteFooter` (`academy/layout.tsx`). **No** `@media print` in `globals.css` (repo search).

**Root cause:** OBS-002–005 — print relies on browser default dark theme + sticky/global header.

**Evidence (print entry):** `src/components/academy/PrintReceiptButton.tsx` — `window.print()`; `print:hidden` on button only.

**Recommended fix:** Add `@media print` rules: hide `header`, `footer`, `PageBackdrop`, force light background/text on `main`; optional billing-only print class scoped to academy billing route.

**Verification:** Print preview on `/academy/billing` — no site nav/footer; title not under header.

**Phase 1 implementation (2027-01-01):** **Resolved (code)** — `src/app/globals.css` `@media print` scoped with `body:has([data-academy-billing-print])`; markers on `src/app/academy/billing/page.tsx` (`data-academy-billing-print`, `billing-print-record`, `billing-screen-only`, print brand line). **Browser print preview:** NOT RUN (no authed billing session in agent run).

---

## GAP-SB-003 {#gap-sb-003}

| Field | Value |
|-------|-------|
| **Requirement IDs** | A03, G06 |
| **Screen** | S04, S06, S07 (shared `AccountShell`) |
| **Title** | Overview and child routes both show active nav state |
| **Classification** | BUG CONFIRMED |
| **Severity** | Medium |
| **Priority** | P1 |
| **Confidence** | HIGH |

**Expected:** Exactly one primary sidebar item active per route.

**Actual:** `navClass("/account")` true when `activePath.startsWith("/account/")`, so `/account/profile` highlights **Overview** and **My profile** (OBS-006).

**Evidence:** `src/components/account/AccountShell.tsx` lines 50–52, 70–82.

**Recommended fix:** Overview uses exact match: `activePath === "/account" || activePath === "/account"` only; children use `startsWith` for their hrefs.

**Verification:** Visit `/account/profile` — only “My profile” active.

**Phase 1 implementation (2027-01-01):** **Resolved** — `src/modules/account/account-shell-nav.ts`; `AccountShell.tsx` + `aria-current="page"`. Vitest: `tests/account-shell-nav.test.ts` (5 cases).

---

## GAP-SB-004 {#gap-sb-004}

| Field | Value |
|-------|-------|
| **Requirement IDs** | D01, D02, D03 |
| **Screen** | S03 |
| **Title** | Multiple receipts without matching invoices (data model, not defect) |
| **Classification** | NOT A BUG — UX CLARITY ONLY |
| **Severity** | Low |
| **Priority** | P3 (Phase 4) |
| **Confidence** | HIGH |

**Expected (business):** Clarify that **Fee Invoices** (installments/manual) and **Payment Receipts** (Razorpay `Order` per course checkout) are separate ledgers. **Not** a financial integrity defect.

**Actual:** Billing page loads both lists independently (`billing/page.tsx` lines 26–58). `FeeInvoice.orderId` optional (`schema.prisma` ~1045). Multiple `Order` rows ⇒ multiple receipts without 1:1 invoices — **valid**.

**Recommended fix:** UI copy + optional link when `feeInvoice.orderId` set; not a backend bug.

**Phase 4 (2027-01-01):** Addressed in `billing/page.tsx` + `billing-summary.ts` — separate fee-invoice vs payment-receipt totals; explainer copy; row links to document routes when applicable.

---

## GAP-SB-005 {#gap-sb-005}

**Phase 3 (2027-01-01):** Addressed via `attendanceSummaryText` — empty copy “No attendance recorded yet.” See [24-PHASE-3-IMPLEMENTATION-REPORT.md](./24-PHASE-3-IMPLEMENTATION-REPORT.md).

| Field | Value |
|-------|-------|
| **Requirement IDs** | C08 |
| **Screen** | S02 |
| **Title** | Attendance shows 0/0 when no attendance rows (OBS-008) |
| **Classification** | PARTIALLY IMPLEMENTED |
| **Severity** | Medium |
| **Priority** | P2 |
| **Confidence** | MEDIUM |

**Expected:** Empty state explains “attendance not recorded yet” vs “0% of classes”.

**Actual:** `attendanceCount={{ present: presentCount, total: attendanceRecords.length }}` — if no records, UI shows 0/0 (`[courseSlug]/page.tsx` ~273, `StudentWorkspaceInteractive`).

**Recommended fix:** If `total === 0`, copy: “Attendance will appear after your first marked session.”

---

## GAP-SB-006 {#gap-sb-006}

| Field | Value |
|-------|-------|
| **Requirement IDs** | E17, G07, G09 |
| **Screen** | S04, S07 |
| **Title** | Settings duplicates Profile security; password only on profile |
| **Classification** | INCONSISTENT |
| **Severity** | Medium |
| **Priority** | P2 |
| **Confidence** | HIGH |

**Evidence:** `src/app/account/settings/page.tsx` links to profile for password. Full security in `AccountProfileClient` + `StudentProfileClient securityOnly`.

**Recommended fix:** Merge settings into profile **or** embed `StudentProfileClient` on settings; remove redundant hop.

---

## GAP-SB-007 {#gap-sb-007}

| Field | Value |
|-------|-------|
| **Requirement IDs** | G09 |
| **Screen** | S07 |
| **Title** | Notifications / Privacy “Coming soon” exposed |
| **Classification** | PARTIALLY IMPLEMENTED |
| **Severity** | Low |
| **Priority** | P3 |
| **Confidence** | HIGH |

**Evidence:** `settings/page.tsx` lines 19–26, `opacity-60`.

**Recommended fix:** Hide until implemented or single “Preferences (coming soon)” line.

---

## GAP-SB-008 {#gap-sb-008}

| Field | Value |
|-------|-------|
| **Requirement IDs** | C07, OBS-011 |
| **Screen** | S02 |
| **Title** | Manual lesson completion — retained behavior |
| **Classification** | IMPLEMENTED (no fix) |
| **Severity** | N/A |
| **Priority** | Deferred / out of scope |
| **Confidence** | HIGH |

**Evidence:** `StudentWorkspaceInteractive.toggleLesson` → `TOGGLE_LESSON` (`StudentWorkspaceInteractive.tsx` ~83–96).

**Reconciliation:** Not a confirmed bug. **Do not** add video tracking or auto-complete without new product requirements.

---

## GAP-SB-009 {#gap-sb-009}

| Field | Value |
|-------|-------|
| **Requirement IDs** | A01, A02, A06, OBS-012 |
| **Screen** | Shared |
| **Title** | Academy vs Account vs Store authenticated chrome differs |
| **Classification** | INCONSISTENT |
| **Severity** | Medium |
| **Priority** | P2 |
| **Confidence** | HIGH |

**Evidence:** Academy: full marketing header/footer. Account: sidebar shell, no footer. Store: `StoreLayoutClient` variant.

**Recommended fix:** Shared “authenticated sub-nav” strip (Academy | Store | Account) without rebuilding marketing site.

---

## GAP-SB-010 {#gap-sb-010}

| Field | Value |
|-------|-------|
| **Requirement IDs** | F09, G10 |
| **Screen** | S05, S06 |
| **Title** | `/account/downloads` and `/account/orders` redirect to `/store/account` |
| **Classification** | INCONSISTENT |
| **Severity** | Medium |
| **Priority** | P2 |
| **Confidence** | HIGH |

**Evidence:** `account/downloads/page.tsx`, `account/orders/page.tsx` — single redirect.

**User impact:** Sidebar promises separate Orders vs Downloads; same destination.

---

## GAP-SB-011 {#gap-sb-011}

| Field | Value |
|-------|-------|
| **Requirement IDs** | D06, D07 |
| **Screen** | S03 |
| **Title** | No per-invoice or per-receipt download; print-all only |
| **Classification** | MISSING |
| **Severity** | Medium |
| **Priority** | P2 |
| **Confidence** | HIGH |

**Evidence:** Billing rows have no download links; global `PrintReceiptButton` only.

**Phase 4 (2027-01-01):** Per-row **View invoice** / **View receipt**; document pages with `BillingPrintButton` (browser print). Report: `25-PHASE-4-IMPLEMENTATION-REPORT.md`.

---

## GAP-SB-012 {#gap-sb-012}

| Field | Value |
|-------|-------|
| **Requirement IDs** | B09, B10, B11 |
| **Screen** | S01 |
| **Title** | Dashboard lacks course progress, resume, next class |
| **Classification** | PARTIALLY IMPLEMENTED |
| **Severity** | Medium |
| **Priority** | P2 |
| **Confidence** | HIGH |

**Evidence:** Dashboard shows enrollments + lesson count only (`dashboard/page.tsx` ~141–174); no `lessonProgress` or next `classSession` on overview.

---

## GAP-SB-013 {#gap-sb-013}

| Field | Value |
|-------|-------|
| **Requirement IDs** | B02 |
| **Screen** | S01 |
| **Title** | Prominent email in student welcome |
| **Classification** | PARTIALLY IMPLEMENTED |
| **Severity** | Low |
| **Priority** | P3 |
| **Confidence** | HIGH |

**Evidence:** `Signed in as {email}` — `dashboard/page.tsx` line 66.

---

## GAP-SB-014 {#gap-sb-014}

| Field | Value |
|-------|-------|
| **Requirement IDs** | I13 (B07 reclassified IMPLEMENTED in matrix) |
| **Screen** | S01 |
| **Title** | Course thumbnail accessible name |
| **Classification** | CONDITIONAL — verify before change |
| **Severity** | Low (if any) |
| **Priority** | P3 (Phase 3, optional) |
| **Confidence** | MEDIUM |

**Evidence:** `OptimizedImage` `alt=""` with course title inside linked heading (`dashboard/page.tsx` ~152–167).

**Reconciliation:** Empty `alt` may be correct for decorative thumb when link text names the course. Run SR pass before adding redundant `alt`.

---

## GAP-SB-015 {#gap-sb-015}

| Field | Value |
|-------|-------|
| **Requirement IDs** | E15 |
| **Screen** | S04 |
| **Title** | No password visibility toggle |
| **Classification** | MISSING |
| **Severity** | Low |
| **Priority** | P3 |
| **Confidence** | HIGH |

**Evidence:** `StudentProfileClient.tsx` password inputs type `password` only.

**Phase 4 (2027-01-01):** `PasswordInputWithToggle` on current/new/confirm fields; confirm-new-password client validation.

**Phase 4.1 (2027-01-01):** Settings hydration — client-only password form mount + input `suppressHydrationWarning`; verified 5× reload on `next start` (report `26-PHASE-4.1-CLOSURE-REPORT.md`).

**Phase 4 final QA (2027-01-01):** Cross-user invoice/receipt ownership with `QA-P4-*` fixtures; report `27-PHASE-4-FINAL-SECURITY-AND-BILLING-QA.md`.

---

## GAP-SB-016 {#gap-sb-016}

| Field | Value |
|-------|-------|
| **Requirement IDs** | — (API maintenance, not user-facing checklist row) |
| **Screen** | S04 |
| **Title** | Separate `/api/account/profile` vs `/api/academy/student` |
| **Classification** | DEFERRED — not a confirmed UX defect |
| **Severity** | Low |
| **Priority** | P4+ / backlog only |
| **Confidence** | HIGH |

**Evidence:** `AccountProfileClient` renders one personal form + `StudentProfileClient` with `securityOnly` for password (`account/profile/page.tsx`, `AccountProfileClient.tsx` L161–167). Password correctly uses academy student API.

**Reconciliation:** Initial “duplicate forms” finding **withdrawn**. Consolidate APIs only if a concrete maintenance or security issue is filed.

---

## Unverified / blocked

| Gap ID | Requirement | Note |
|--------|-------------|------|
| GAP-SB-017 | I01–I05 | **Closed (Phase 5)** — Playwright overflow matrix; report 28 |
| GAP-SB-018 | J13 | Console errors on student pages — BLOCKED without logged-in browser session |