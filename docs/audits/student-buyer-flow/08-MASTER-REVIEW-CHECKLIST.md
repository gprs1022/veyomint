# 08 — Master Review Checklist

**Reconciled:** 2027-01-01. Task mapping: [11-FINAL-IMPLEMENTATION-PLAN.md](./11-FINAL-IMPLEMENTATION-PLAN.md). QA: [13-FINAL-QA-AND-REGRESSION-CHECKLIST.md](./13-FINAL-QA-AND-REGRESSION-CHECKLIST.md).

Do not check items until implemented and verified. References: **GAP-SB-xxx** or requirement **A01** etc.

**Out of scope:** GAP-SB-008 (manual lessons retain), GAP-SB-016 (API merge deferred).

## Confirmed bugs / core defects (Phase 1 code complete 2027-01-01)

- [x] **TASK-P1-001** / GAP-SB-001 / C03 — Past classes excluded from Upcoming (Vitest PASSED; seeded UI NOT RUN)
- [ ] **TASK-P1-002** / GAP-SB-002 — Billing print without site chrome (CSS shipped; **print preview NOT RUN**)
- [x] **TASK-P1-003** / GAP-SB-003 / A03,G06 — Single active item in account sidebar (Vitest PASSED)

## Security & financial integrity

- [ ] **J01** — Protected routes redirect unauthenticated users (verified by e2e spec; re-run after changes)
- [ ] **J02** — Workspace gating (Vitest; keep passing)
- [ ] **J05** — Billing lists scoped to `userId`
- [ ] **J06** — Download license ownership
- [ ] **D12** — No cross-user invoice/receipt leakage

## Shared layout (A01–A08)

- [ ] **BL-004** / A01 — Academy | Store | Account navigation
- [ ] **GAP-SB-009** / A02 — Authenticated footer policy
- [ ] **TASK-P1-003** / GAP-SB-003 / A03,G06 — Nav active state
- [ ] **BL-005** / G10 — Orders/downloads route clarity

## Student dashboard (S01, B01–B13)

- [ ] **BL-006** / B09–B11 — Progress + next class on dashboard
- [ ] **GAP-SB-013** / B02 — Email display policy
- [ ] **GAP-SB-014** / B07 — Thumbnail alt text
- [ ] **B13** — Loading skeleton if added

## Course details (S02, C01–C15)

- [ ] **TASK-P1-001** / GAP-SB-001 / C03 — Upcoming filter
- [ ] **BL-008** / C08 — Attendance 0/0 copy
- [ ] **C14** — Support form double-submit hardening (optional)

## Fees & receipts (S03, D01–D12)

- [ ] **BL-003** / D08–D10 — Print layout
- [ ] **BL-007** / D06–D07 — Per-document export (if approved)
- [ ] **BL-014** / D03 — Invoice vs receipt explanatory copy

## Profile & security (S04, E01–E17)

- [ ] **BL-010** / E17 — Settings/profile duplication resolved
- [ ] **BL-013** / E15 — Password visibility (if approved)
- [ ] **E14** — Password confirm field (if approved)

## Downloads & licenses (S05, F01–F09)

- [ ] **F04** — Download authorization regression test
- [ ] **BL-005** / F09 — Nav label alignment

## Account overview & settings (S06–S07, G01–G10)

- [ ] **G06** — Covered by TASK-P1-003 above
- [ ] **BL-010** / G09 — Placeholder cards

## Responsive design (I01–I07)

- [x] **GAP-SB-017** — responsive matrix (Phase 5, report 28)
- [ ] **I06** — No horizontal overflow on account/academy auth pages

## Accessibility (I08–I15)

- [ ] **GAP-SB-014** / I13 — Meaningful alts
- [ ] **I11** — Contrast check (tooling)

## Performance (J11–J12)

- [ ] **J12** — Thumbnails use OptimizedImage (maintain)

## Regression testing (J15–J16)

- [ ] **BL-011** — Playwright student + buyer flows
- [ ] Full `npm run check` on release branch

## Blocked / unverified (document only)

- [ ] **GAP-SB-018** / J13 — Console errors with auth session
- [ ] **D11** — Print pagination QA
- [ ] **I01–I05** — Full viewport matrix