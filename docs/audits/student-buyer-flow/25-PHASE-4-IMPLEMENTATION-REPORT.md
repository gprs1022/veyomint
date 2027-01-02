# 25 — Phase 4 Implementation Report (Billing documents, account security UX, polish)

**Date:** 2027-01-01  
**Baseline (pre–Phase 4):** `npm run check` — **150** Vitest tests  
**Scope:** TASK-P4-001 … P4-010 per user-approved Phase 4 charter. Phase 5 **not** started.

---

## Executive summary (English)

Phase 4 clarifies **fee invoices vs payment receipts** on `/academy/billing`, adds **per-document printable views** with **server-side ownership** checks, fixes **billing print** styling (white page, hidden chrome), improves **password change UX** (show/hide + confirm-new-password client validation), removes **duplicate course progress** on the workspace (single **Learning progress** card), classifies **console 404** debt from Phase 3 QA, and re-verifies **orders/downloads** redirects.

**No changes** to Razorpay verification, webhooks, enrollment grants, invoice/receipt calculations, tax logic, or auth policy beyond UI validation.

**Automated:** `npm run check` — **155** tests (**PASS**); `npx next build` — **PASS**.  
**Browser:** Playwright **8/8 PASS** on `http://localhost:3003` (dev; see evidence).  
**Not verified in this pass:** live **password rotation** and **multi-session revocation** (P4-007); full **A4 print/PDF** capture (P4-004 layout implemented in CSS; manual print QA recommended).

**Hinglish:** Billing ab clear labels + alag invoice/receipt pages hain; galat student URL pe document nahi dikhega. Password form me confirm + show/hide aa gaya. Course page pe ab ek hi progress bar. Automated tests green; password change / session revoke abhi manual sign-off pending.

---

## Task status

| Task | Gap / note | Status |
|------|------------|--------|
| P4-001 Billing clarity | GAP-SB-004 | **Done** — copy + separate totals via `billing-summary.ts` |
| P4-002 Individual invoice | GAP-SB-011 | **Done** — `/academy/billing/invoices/[invoiceId]` |
| P4-003 Individual receipt | — | **Done** — `/academy/billing/receipts/[orderId]` (print for PAID only) |
| P4-004 Print layout | GAP-SB-002 (partial) | **Done (CSS)** — screen dark unchanged; print white canvas |
| P4-005 Password visibility | GAP-SB-015 | **Done** — `PasswordInputWithToggle` |
| P4-006 Confirm new password | — | **Done** — client match; confirm not sent to API |
| P4-007 Password/session verify | — | **NOT VERIFIED** — no disposable rotation / dual-session run |
| P4-008 Dedupe progress | Phase 3 QA | **Done** — removed server “Course progress” block |
| P4-009 Console 404s | Phase 3 QA | **Documented** — inconclusive without URL capture |
| P4-010 Orders/Downloads | — | **Verified** — Playwright 2/2 (dev 3003) |

---

## Architecture decisions

1. **Financial authority unchanged** — `FeeInvoice` and `Order` remain source rows; UI only reads via existing/list + new `student-billing.repo` document queries scoped by `userId`.
2. **Totals** — `summarizeStudentBilling()` computes **invoice pending/paid** and **order paid** separately to avoid double-counting when an invoice links to an order.
3. **Documents** — Browser **Print / Save as PDF** via `BillingPrintButton` (`window.print()`); no new PDF library.
4. **Ownership** — `requireStudentFeeInvoice` / `requireStudentPaymentOrder` throw `NotFoundError` → `notFound()` (soft 404 in App Router; E2E asserts no invoice heading).
5. **Password confirm** — Zod/client check only; server still validates current + new password on existing endpoint.
6. **Progress** — **Learning progress** in `StudentWorkspaceInteractive` is authoritative and updates after lesson actions; server RSC progress block removed.

---

## Changed / added files (Phase 4–relevant)

| Area | Files |
|------|--------|
| Billing data | `src/modules/academy/student-billing.repo.ts`, `src/modules/academy/billing-summary.ts` |
| Billing UI | `src/app/academy/billing/page.tsx`, `layout.tsx`, `invoices/[invoiceId]/page.tsx`, `receipts/[orderId]/page.tsx` |
| Print | `src/components/academy/BillingPrintButton.tsx`, `src/app/globals.css` (`@media print` for auth workspace + billing) |
| Security UX | `src/components/ui/PasswordInputWithToggle.tsx`, `StudentProfileClient.tsx`, `src/lib/profile/profile-field-ids.ts` |
| Progress dedupe | `src/app/academy/dashboard/[courseSlug]/page.tsx` |
| Nav | `src/modules/account/account-shell-nav.ts` |
| Removed | `src/components/academy/PrintReceiptButton.tsx` (replaced by shared print button + document pages) |
| Tests | `tests/billing-summary.test.ts`, `tests/student-password-form.test.ts`, `tests/account-shell-nav.test.ts` |
| E2E | `e2e/phase4-billing-security.spec.ts`, `e2e/student-auth.ts`, `e2e/global-setup-student-auth.ts`, updated `e2e/phase3-academy-and-store.spec.ts` |
| Evidence | `docs/audits/student-buyer-flow/qa-evidence/phase4/*` |

*(Working tree may include unrelated Phase 2–3 / account-hub files from prior phases; diff not limited to Phase 4 only.)*

---

## Ownership verification

| Check | Method | Result |
|-------|--------|--------|
| Foreign invoice UUID | Playwright + `notFound` UI | **PASS** |
| Repo `userId` filter | Code review `findFirst({ where: { id, userId }})` | **PASS** |
| Vitest for repo mocks | — | **Not added** (rely on integration E2E + repo guard) |

---

## Print layout (P4-004)

- **Screen:** Authenticated dark workspace preserved.
- **Print:** `html`, `body`, `[data-auth-workspace]`, `.auth-workspace`, `.academy-billing-print` forced to white background and dark text; sidebar, pillar nav, marketing/authenticated footers, consent, and `.billing-screen-only` hidden.
- **Evidence gap:** No A4 PDF artifacts saved this run — validate via Chrome Print Preview on `/academy/billing`, invoice/receipt document routes.

---

## Password UX (P4-005 / P4-006)

- Current, new, and confirm fields use `type="password"` by default with **Show password / Hide password** toggle (`aria-pressed`, `type="button"`).
- Mismatch blocks submit with existing inline error pattern; confirm field omitted from API payload.

---

## Console 404 (P4-009)

See `qa-evidence/phase4/console-404-investigation.md`. Phase 3 export lacked failed URLs; likely seed media or stale dev chunks — **no application suppressor added**.

---

## Automated test results

| Command | Result |
|---------|--------|
| `npm run check` (tsc + eslint + vitest) | **155/155 PASS** |
| `npx next build` | **PASS** |
| Playwright phase4 config | **8/8 PASS** (dev `localhost:3003`) |

Machine-readable: `qa-evidence/phase4/automated-checks.json`, `qa-evidence/phase4/playwright-results.json`.

---

## Production-mode browser QA

- **`next start -p 3100`** after clean `next build`: login API **200** when `NODE_ENV=production` on server.
- **Blocker observed during QA:** Corrupted `.next` (mixed dev/prod) → login **500**; stray `NODE_ENV` in shell breaks Playwright `webServer` health check. **Mitigation:** `npx next build` then single `next start` with `NODE_ENV=production`; do not run `next dev` on same `.next` tree.
- Full Phase 4 Playwright suite rerun on **`next start`** not executed after fix (dev run used for final green run).

---

## Remaining blockers / product sign-off

1. **P4-007** — Password change + session revocation multi-browser verification (**NOT VERIFIED**).
2. **Print PDF screenshots** — Manual A4 capture for billing summary + multi-row accounts.
3. **P4-009** — Optional CDP network log on course workspace to name exact 404 URLs.
4. **Rate limit** — E2E uses one login via `globalSetup`; repeated local QA may hit `auth:login` 5/15min unless server restarted.

---

## Git diff summary (approximate)

`24` tracked paths touched in broader working tree (~+1024 / −446 lines per `git diff --stat`); Phase 4 core deltas listed above. **No commit** per charter.

---

## Evidence paths

- `docs/audits/student-buyer-flow/qa-evidence/phase4/playwright-results.json`
- `docs/audits/student-buyer-flow/qa-evidence/phase4/automated-checks.json`
- `docs/audits/student-buyer-flow/qa-evidence/phase4/console-404-investigation.md`
- `docs/audits/student-buyer-flow/qa-evidence/phase4/playwright-student-auth.json` (generated; session cookie — do not commit to public repos)

---

## Status

**PHASE 4 IMPLEMENTED — REMAINING QA ITEMS DOCUMENTED** (P4-007 live security verification; production-mode Playwright + print PDF evidence pending product-owner acceptance).