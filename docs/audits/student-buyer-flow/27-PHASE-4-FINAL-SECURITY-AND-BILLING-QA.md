# 27 — Phase 4 Final Security & Billing QA (Option A fixtures)

**Date:** 2027-01-01  
**Approval:** Product owner approved isolated local-only fixture preparation and fixture-based verification.  
**Prior reports:** [25](./25-PHASE-4-IMPLEMENTATION-REPORT.md), [26](./26-PHASE-4.1-CLOSURE-REPORT.md)  
**Public marketing audit:** Independent Chrome DevTools production run **6/6 PASS** — **not repeated** in this pass.

---

## Executive summary

Local Postgres was confirmed isolated. **QA-P4** tagged fixtures were inserted (no destructive reset, no real payments, no schema changes). Cross-user **invoice** and **receipt** access, populated billing UI, A4 PDFs (including **2-page** billing summary), store license denial, and **live password rotation + dual-session revocation** on `qa-password-rotate@veyomint.local` were verified on **`next start :3100`**.

**Automated:** `npm run check` **160/160**; fixture Playwright **9/9 PASS**.  
**Phase 5 polish (documented only):** mobile privacy banner overlap; logo preload warning.

**Status:** **PHASE 4 VERIFIED WITH DOCUMENTED CONDITIONS** — ready for Phase 5 planning after PO review (see §13).

---

## 1. Database isolation

| Check | Result |
|-------|--------|
| `DATABASE_URL` host | `localhost:5432/veyomint` |
| Remote host patterns | **Rejected** by `scripts/qa-phase4-prepare-fixtures.mjs` |
| Production data | **Not modified** |

---

## 2. Fixture inventory

**Prepare:** `node scripts/qa-phase4-prepare-fixtures.mjs`  
**Sanitized inventory:** [`qa-evidence/phase4-fixtures/fixture-inventory.json`](./qa-evidence/phase4-fixtures/fixture-inventory.json)

| Entity | Tag / id | Owner |
|--------|----------|--------|
| Fee invoices ×8 | `QA-P4-INV-*` | Student A (7), Student B (1) |
| Academy `Order` PAID | `qa-p4-fix-academy-order-student-a` | Student A (`VEY-2027-01003`) |
| Store order + license | `QA-P4-STORE-001`, `QA-P4-LIC-BUYER-01` | Buyer |
| Disposable password user | `qa-password-rotate@veyomint.local` | STUDENT capability |

Amounts use existing course `price_minor` or explicit fixture integers — **no invented tax/GSTIN**.

---

## 3. Settings hydration (Phase 4.1 carry-forward)

Already fixed and verified in [26](./26-PHASE-4.1-CLOSURE-REPORT.md) (client-only password form + `suppressHydrationWarning`). **Not re-audited** in this fixture pass.

---

## 4. Security verification matrix

Machine-readable: [`qa-evidence/phase4-fixtures/security-verification-results.json`](./qa-evidence/phase4-fixtures/security-verification-results.json)

| # | Actor | Resource | Expected | Result |
|---|--------|----------|----------|--------|
| 1 | Student A | Invoice `QA-P4-INV-A-001` | Own document | **PASS** |
| 2 | Student A | Invoice `QA-P4-INV-B-001` | Not found / no data leak | **PASS** |
| 3 | Student B | Invoice B | Own document | **PASS** |
| 4 | Student A | Receipt (academy order) | Course payment receipt | **PASS** |
| 5 | Student B | Same receipt | No receipt content | **PASS** |
| 6 | Buyer | `/store/account?section=downloads` | Downloads section | **PASS** |
| 7 | Student A | `GET /api/store/download/{buyerLicense}` | 403/404 | **PASS** |
| 8 | Password account | Change + revoke other session | Other session 401; old password fails | **PASS** |
| 9 | Password account | New password login | 200 | **PASS** |
| 10 | Password account | After test cleanup | Restored `SEED_DEV_PASSWORD` hash | **PASS** |

**Server enforcement:** `requireStudentFeeInvoice` / `requireStudentPaymentOrder` with `where: { id, userId }`.

---

## 5. Populated billing & totals

Student A billing page shows **7** fee invoice rows + **1** paid payment receipt row.

Separate summary totals (no double-count of linked invoice + order):

- Pending invoice total (fixture data): **₹5,000.00** equivalent (500000 minor) across pending/overdue rows
- Paid invoice subtotals and paid receipt **₹2,999.00** (299900 minor) on receipt row — displayed in **Payment receipts** section

Screenshot: `qa-evidence/phase4-fixtures/billing-summary-screen.png`

---

## 6. Print / PDF evidence

| Artifact | Pages (est.) | Path |
|----------|----------------|------|
| Individual invoice | 1 | `qa-evidence/phase4-fixtures/invoice-a4.pdf` |
| Individual receipt | 1 | `qa-evidence/phase4-fixtures/receipt-a4.pdf` |
| Billing summary | **2** | `qa-evidence/phase4-fixtures/billing-summary-multipage.pdf` |

Metadata: [`qa-evidence/phase4-fixtures/pdf-metadata.json`](./qa-evidence/phase4-fixtures/pdf-metadata.json)

Print styles: white background, dark text (consistent with `phase4-verify` print probe).

---

## 7. Password confirmation UX

Covered by Phase 4.1 + prior `phase4-verify` (three fields, toggles). **Live rotation** only on disposable account (not shared `student@`).

---

## 8. Orders & Downloads

Shared H1 “Store purchases” with distinct sections — verified in Phase 4.1 Playwright (`#store-orders`, `#store-downloads`). **Not re-run** in fixture suite.

---

## 9. Automated checks

| Command | Result |
|---------|--------|
| `npm run check` | **160/160** PASS |
| `npx next build` | **PASS** (prior in-session) |
| `npx playwright test --config=.../playwright.phase4-fixtures.config.ts` | **9/9** PASS |

Output: [`qa-evidence/phase4-fixtures/playwright-results.json`](./qa-evidence/phase4-fixtures/playwright-results.json)  
Checks snapshot: [`qa-evidence/phase4-fixtures/automated-checks.json`](./qa-evidence/phase4-fixtures/automated-checks.json)

---

## 10. Source changes (fixture tooling only)

| Path | Purpose |
|------|---------|
| `scripts/qa-phase4-prepare-fixtures.mjs` | Idempotent local fixtures |
| `scripts/qa-phase4-cleanup-fixtures.mjs` | Remove QA-P4 rows only |
| `scripts/qa-phase4-restore-password-rotate.mjs` | Reset disposable password hash |
| `scripts/qa-phase4-pdf-page-counts.mjs` | PDF metadata helper |
| `e2e/phase4-fixture-security.spec.ts` | Fixture-based verification |
| `docs/.../qa-evidence/phase4-fixtures/*` | Evidence & configs |

No payment, webhook, schema, or auth policy changes.

---

## 11. Cleanup instructions

```bash
# Remove only QA-P4 invoice/order/store fixture rows
node scripts/qa-phase4-cleanup-fixtures.mjs

# Reset disposable password account to SEED_DEV_PASSWORD
npx tsx scripts/qa-phase4-restore-password-rotate.mjs
```

Keeps `qa-password-rotate@veyomint.local` user row; deletes tagged financial rows only.

---

## 12. Phase 5 polish (recorded, not fixed)

- Mobile **privacy banner overlap** (marketing)
- **Logo preload** warning

---

## 13. Remaining conditions before “fully verified” sign-off

| Item | Status |
|------|--------|
| Cross-user documents with real rows | **Verified** |
| Populated multi-page billing PDF | **Verified** (2 pages) |
| Password + session revocation | **Verified** (disposable account) |
| Full responsive regression matrix | Deferred to Phase 5 |
| E2E rate limit when many logins per IP | Mitigated via `beforeAll` storage state; **restart `next start`** if 429 during QA |

---

## Final status

**PHASE 4 VERIFIED WITH DOCUMENTED CONDITIONS** — Core billing security and document UX are fixture-verified on local production-mode runtime; Phase 5 should pick up polish items and full responsive regression. **Phase 5 not started.** Await product-owner review.