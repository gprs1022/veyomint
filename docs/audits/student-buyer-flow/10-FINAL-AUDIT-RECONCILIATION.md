# 10 — Final Audit Reconciliation (Cursor × Antigravity)

**Date:** 2027-01-01  
**No application source code modified.**

## 1. Statistics reconciliation

### Matrix-derived counts (authoritative)

Parsed from [03-REQUIREMENT-TRACEABILITY-MATRIX.md](./03-REQUIREMENT-TRACEABILITY-MATRIX.md):

| Implementation Status | Count |
|------------------------|------:|
| IMPLEMENTED | 60 |
| PARTIALLY IMPLEMENTED | 46 |
| MISSING | 7 |
| BUG CONFIRMED | 3 |
| INCONSISTENT | 6 |
| NOT APPLICABLE | 0 |
| NOT VERIFIED | 8 |
| BLOCKED | 1 |
| **Total** | **131** |

### Antigravity vs Cursor initial summary

| Issue | Resolution |
|-------|------------|
| Antigravity reported 59 IMPLEMENTED | Correct at their snapshot; **60** after B07 reconciliation |
| Cursor `00` had 74 IMPLEMENTED / 2 BUG | **Incorrect** — replaced with matrix counts |
| Antigravity 3 BUG CONFIRMED | **Confirmed** — A03, C03, G06 |
| Duplicate bug counting | **3 requirement rows → 2 root causes** (GAP-SB-003) + print gap (GAP-SB-002) |

### Data quality fix

- **B04** matrix row contained `PENDING|OVERDUE` which broke pipe parsing; corrected to “PENDING or OVERDUE”.

## 2. Gap classification corrections

### GAP-SB-001 — Upcoming classes ✅ defect

- **Verdict:** Confirmed. Filter `SCHEDULED || LIVE` without temporal bounds (`[courseSlug]/page.tsx` 64–67).
- **Fix boundary:** Timezone-aware `startsAt` (+ `durationMinutes`) vs `now`; keep `COMPLETED` / `CANCELLED` semantics; **do not** auto-flip DB status to `COMPLETED` without admin/cron policy.
- **Upcoming vs live vs past:** Upcoming = future scheduled; Live = status LIVE or within live window; Past = `COMPLETED` or ended scheduled sessions in “Recorded” section.

### GAP-SB-002 — Billing print ✅ gap

- **Verdict:** Confirmed presentation gap.
- **Evidence:** `src/components/academy/PrintReceiptButton.tsx` → `window.print()`; no `@media print` in `globals.css`.
- **Scope:** Billing/route print only; **do not** change public marketing pages.

### GAP-SB-003 — Active nav ✅ defect

- **Verdict:** Confirmed. `AccountShell.navClass("/account")` uses `startsWith("/account/")` → A03 + G06 both BUG CONFIRMED.
- **Fix:** Overview exact match only.

### GAP-SB-004 — Invoice vs receipt ✅ UX only

- **Verdict:** **Not** a financial integrity bug.
- **Evidence:** Separate `FeeInvoice` and `Order` models; `FeeInvoice.orderId` optional (`schema.prisma`).
- **Action:** Labels + short explainer on S03 only. No auto-invoice generation; no payment logic changes.

### GAP-SB-005 — Attendance ✅

- Copy when `total === 0`: “No attendance recorded yet.” Keep `presentCount / attendanceRecords.length`.

### GAP-SB-006 / GAP-SB-007 — Settings ✅

- Consolidate **navigation**: security/preferences on profile; remove Coming Soon from production settings UI.
- Reuse `AccountProfileClient`, `AccountInterestsClient`, `StudentProfileClient` (`securityOnly`).

### GAP-SB-008 — Lessons ✅ retained

- Manual `TOGGLE_LESSON` is **implemented product behavior**, not a bug.
- **Excluded:** Video tracking, auto-complete, new LMS rules.

### GAP-SB-009 — Layouts ✅

- Shared **authenticated** tokens + tri-nav (Academy | Store | Account) when session exists.
- **Preserve** public Academy/Store marketing layouts (`academy/layout.tsx`, store landing).
- Inspect `src/app/account/layout.tsx` vs `academy/layout.tsx` before structural moves.

### GAP-SB-010 — Orders / Downloads ✅

- **Evidence:** `/account/orders` and `/account/downloads` redirect to `/store/account`.
- **Destination:** Single page lists **licenses/downloads only** — no separate order history UI (`store/account/page.tsx`).
- **Smallest fix:** Rename sidebar links (e.g. “Store purchases”) **or** add on-page anchors/sections if order list is added later — **do not** duplicate `getBuyerStoreLicenses` backend.

### GAP-SB-011 — Billing documents ✅

- Row-level print/HTML using existing Prisma fields; `requireUser` + `userId` scope.
- **No** new PDF library unless PO approves.

### GAP-SB-012 — Dashboard ✅

- Reuse `lessonProgress`, `classSession` queries from workspace repo patterns.
- Progress %, next valid upcoming class, “View course” (resume only if last-lesson data exists — **not** new player).

### GAP-SB-013 — Email ✅

- Remove “Signed in as {email}” from S01 hero; keep on profile/store hub where appropriate.

### GAP-SB-014 — Alt text ✅ corrected

- **Withdrawn** as automatic defect. Linked card pattern: title in link may satisfy accessible name; empty `alt` may be decorative.
- Phase 3: optional a11y audit with screen reader; meaningful `alt` only if SR gap proven.

### GAP-SB-015 — Password UX ✅

- Visibility toggle + confirm field + existing server validation; keep revoke-other-sessions.

### GAP-SB-016 — API paths ✅ deferred

- **Correction:** `AccountProfileClient` mounts `StudentProfileClient` with `securityOnly` — **one** personal form, password via academy student API.
- API consolidation deferred unless maintenance need proven.

### GAP-SB-017 — Responsive ✅ unverified

- Missing evidence: no authed Playwright at 320–1920 on S01–S07. Blocker: test accounts + time.

### GAP-SB-018 — Console ✅ blocked

- Missing evidence: no logged-in browser session during audit. Blocker: credentials/fixtures.

## 3. Disagreements resolved

| Topic | Cursor initial | Reconciled |
|-------|----------------|------------|
| Unique bug count | 2 in summary | 2 logic + 1 print gap; 3 BUG rows in matrix |
| GAP-SB-016 | P2 duplicate APIs | Deferred / overstated UI duplication |
| GAP-SB-014 | P2 a11y bug | P3 conditional audit only |
| GAP-SB-004 | Low UX | Not financial bug |

## 4. Unresolved blockers (implementation planning)

- Staging student/buyer test users not in repo docs.
- Playwright lacks enrolled-student journey.
- Print preview QA requires manual browser.

## 5. Approval gate

All tasks in [11-FINAL-IMPLEMENTATION-PLAN.md](./11-FINAL-IMPLEMENTATION-PLAN.md) remain **Pending Review**.