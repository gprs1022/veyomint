# 09 — Review and Approval

**Reconciled:** 2027-01-01. Implementation tasks: [11-FINAL-IMPLEMENTATION-PLAN.md](./11-FINAL-IMPLEMENTATION-PLAN.md).

| Gap ID | Finding | Priority | Recommendation | Evidence Confidence | Decision | Reviewer Notes |
|--------|---------|----------|----------------|---------------------|----------|----------------|
| GAP-SB-001 | Past SCHEDULED in Upcoming | P1 | TASK-P1-001 time partition | HIGH | **Approved — Implemented** | PO approved 2027-01-01; `class-session-upcoming.ts` |
| GAP-SB-002 | Billing print chrome | P1 | TASK-P1-002 scoped print CSS | HIGH | **Approved — Implemented** | PO approved 2027-01-01; print CSS scoped to billing |
| GAP-SB-003 | Dual sidebar active (A03,G06) | P1 | TASK-P1-003 exact Overview | HIGH | **Approved — Implemented** | PO approved 2027-01-01; `account-shell-nav.ts` |
| GAP-SB-004 | Invoice vs receipt clarity | P3 | TASK-P4-001 copy only | HIGH | Pending Review | Not financial bug |
| GAP-SB-005 | Attendance 0/0 | P2 | TASK-P3-001 empty copy | MEDIUM | Pending Review | |
| GAP-SB-006 | Settings vs profile | P2 | TASK-P2-001 merge | HIGH | Pending Review | |
| GAP-SB-007 | Coming soon cards | P3 | TASK-P2-001 remove | HIGH | Pending Review | |
| GAP-SB-008 | Manual lessons | — | **No change** | HIGH | Pending Review | Retain behavior |
| GAP-SB-009 | Auth layout parity | P2 | TASK-P2-002 tri-nav | HIGH | Pending Review | |
| GAP-SB-010 | Orders/downloads nav | P2 | TASK-P2-003 label/sections | HIGH | Pending Review | |
| GAP-SB-011 | Per-row billing print | P2 | TASK-P4-002 | HIGH | Pending Review | No PDF dep |
| GAP-SB-012 | Dashboard learning summary | P2 | TASK-P3-002 | HIGH | Pending Review | |
| GAP-SB-013 | Email on dashboard | P3 | TASK-P3-003 | HIGH | Pending Review | |
| GAP-SB-014 | Thumbnail a11y | P3 | TASK-P3-004 optional | MEDIUM | Needs More Evidence | SR audit first |
| GAP-SB-015 | Password UX | P3 | TASK-P4-003 | HIGH | Pending Review | |
| GAP-SB-016 | API paths | — | **Deferred** | HIGH | Deferred | securityOnly OK |
| GAP-SB-017 | Responsive matrix | P2 | Phase 5 Playwright | LOW | **Verified** 2027-01-02 | Awaiting PO release sign-off |
| GAP-SB-018 | Console errors | P2 | TASK-P5-002 | LOW | Blocked | No authed session |

### Phase approval (bulk)

| Phase | Approve? (PO) | Notes |
|-------|---------------|-------|
| Phase 1 | ☑ | Implemented 2027-01-01 (TASK-P1-001–003); print browser QA NOT RUN |
| Phase 2 | ☐ | |
| Phase 3 | ☐ | |
| Phase 4 | ☐ | |
| Phase 5 | ☐ | |

**Phase 1 implemented** — see [14-PHASE-1-IMPLEMENTATION-REPORT.md](./14-PHASE-1-IMPLEMENTATION-REPORT.md). Phases 2–5 still require approval before code.