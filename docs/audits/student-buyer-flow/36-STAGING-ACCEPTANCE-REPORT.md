# 36 — Staging Acceptance Report (PO-approved controlled staging)

**Date:** 2027-01-02  
**Product owner:** Controlled staging deployment **approved** (isolated staging only; **production deploy not approved**).  
**Agent outcome:** **STAGING BLOCKED — REMAINING ISSUES DOCUMENTED**

---

## 1. Release candidate identity

| Field | Value |
|-------|--------|
| **GitHub RC branch** | **`release/student-buyer-rc`** → `origin/release/student-buyer-rc` |
| **RC commit (HEAD)** | **`535e3c6`** — `docs: add student-buyer release audits and payment playbooks` (tip of 7-commit stack from `08a48972`) |
| **Full SHA** | `535e3c6f681888603f63ca302565320cbdf51e0e` |
| **Repository** | `https://github.com/gprs1022/veyomint` |
| **Prior baseline** | `08a48972` — `feat(account): IMP-028…` on `feat/design` |
| **Local RC runtime (prior acceptance)** | `http://127.0.0.1:3100` / `:3101` (`next start`, clean build) |

**RC push (2027-01-02):** Seven commits pushed to **`release/student-buyer-rc`** only. **`main` not updated.** Production deploy **not** approved.

**Separate approval still required:** merge/PR to `main`, Vercel **production** promotion, Neon production `migrate deploy`, live Razorpay keys on production URL.

---

## 2. Cloud staging target — not established

| Check | Result |
|-------|--------|
| Vercel staging project / preview URL | **Not linked** in workspace (no `.vercel/`); CLI deploy not executed |
| Neon staging `DATABASE_URL` | **Not configured** — workstation `.env` points to **`localhost:5432` only** |
| Production Neon / remote DB | **Not used** for migration or unpublish scripts |
| `gh` / forge auth | **Failed** (cannot push RC without credential fix) |
| Razorpay on workstation | **`live`** key mode detected — **Gate D unsafe** until `rzp_test_*` on staging host |

**Isolation verdict:** True **cloud staging isolation was not established**. Per PO §3, work **stopped** before any production deploy. Non-production **local PostgreSQL** was used only for approved **DRAFT** catalog + founder LinkedIn CMS row (not production).

---

## 3. Database (local non-production only)

| Step | Result |
|------|--------|
| Target | `localhost:5432` / database `veyomint` |
| Snapshot before migrate | **Not automated** (local dev DB; PO Neon snapshot required on real staging) |
| `prisma migrate deploy` | **PASS** — applied pending `0010_store_payment_events` |
| Destructive reset | **Not run** |

---

## 4. PO-approved catalog hygiene (local DB)

**Action:** `node --env-file=.env scripts/qa-unpublish-razorpay-test-catalog.mjs --apply` (local guard).

| Record | Slug / SKU | DB status after apply | Orders / licenses |
|--------|------------|----------------------|-------------------|
| Academy course | `razorpay-live-test-1-inr` | **DRAFT** | 0 orders |
| Store asset | `VST-TEST-1INR` | **DRAFT** | 2 licenses retained |

Evidence: `qa-evidence/staging-prep/razorpay-test-catalog-unpublish.json`

### Visibility verification (runtime)

Evidence: `qa-evidence/staging-acceptance/catalog-visibility.json` against `http://127.0.0.1:3101`.

| Route | HTTP | Lists “Razorpay Live Test” in HTML |
|-------|------|----------------------------------|
| `/academy` | 200 | **Yes** (stale) |
| `/store/shop` | 200 | **Yes** (stale) |
| `/academy/courses/razorpay-live-test-1-inr` | 200 | **Yes** (stale) |
| `/store/shop/razorpay-live-test-1-inr` | 200 | **Yes** (stale) |

**Defect STA-01 (Medium):** `getPublishedCourses` / `getPublishedCourseBySlug` use `unstable_cache` (`revalidate: 300`, tags `academy:courses`). Status changed to **DRAFT** in DB but **cached HTML still served**. **Remediation on staging:** after Admin/script unpublish, call `revalidateTag('academy:courses')` / store equivalent (or redeploy + wait TTL). Production catalog unchanged (PO: separate approval).

---

## 5. Team LinkedIn (local CMS)

**PO destination:** `https://www.linkedin.com/company/veyomint`

**Action:** `node --env-file=.env scripts/qa-staging-founder-linkedin.mjs` — updated **`pradeep-singh`** row.

**Render check (`/team`):**

| Check | Result |
|-------|--------|
| `company/veyomint` present | **Yes** |
| `company/gprstech` present | **Yes** (another team card or cached aggregate — founder row updated in DB) |

Re-verify on cloud staging after deploy + CMS save.

---

## 6. Gate D — Razorpay test-mode E2E

**Status:** **NOT RUN** — workstation configured for **live** keys; webhook E2E requires **staging HTTPS URL** + `rzp_test_*` + Razorpay test webhook pointing to staging `/api/webhooks/razorpay`.

**Prepared playbook:** doc **35** §15; `docs/30-PAYMENT-LIVE-TEST-SCENARIOS.md` (test-key subset only).

Unit coverage unchanged: `tests/billing.test.ts`, webhook invalid signature log in suite.

---

## 7. Gate E — Registration & password recovery

**Status:** **NOT RUN** on cloud staging (no staging URL, no isolated mail sink configured).

Disposable accounts **approved by PO** for staging-only run when Resend/staging domain is ready.

Vitest: `tests/auth-verification.test.ts`, `tests/auth-schema.test.ts` — **PASS** (local CI).

---

## 8. Gate F — GTM consent

**Status:** **PARTIAL** (local production-mode server only)

| Check | Result |
|-------|--------|
| P5-007 @ 375×812 hero vs banner | **PASS** (`e2e/phase5-final-regression.spec.ts`) |
| 320 / 390 / desktop on staging HTTPS | **NOT RUN** |
| Accept / decline persistence on staging | **NOT RUN** |

Evidence: `qa-evidence/staging-prep/consent-375-after.png`

---

## 9. Targeted regression (local `3101`, post-fixture)

| Area | Result | Notes |
|------|--------|-------|
| Workspace `2d-character-animation-fundamentals` | **200** on dashboard path | `qa-staging-prep-http-verify.json` |
| Buyer workspace API | **403** | Guard intact |
| Consent P5-007 | **PASS** | |
| Catalog hidden from public | **FAIL (cache)** | STA-01 |
| Team founder LinkedIn | **DB updated** | Page may still show other gprstech link |
| Full §10 matrix on staging URL | **NOT RUN** | Blocked on cloud staging |

**Not repeated:** Phase 4 password rotation, full billing security audit.

Prior baseline unchanged: doc **34** (83 Playwright, 77 overflow, MIME/chunk/hydration zero).

---

## 10. Authentication artifacts

- `playwright/.auth/` — gitignored  
- `/docs/audits/**/storage-*.json` — gitignored (doc **33** Gate A)

---

## 11. Rollback readiness

| Layer | Staging (when deployed) |
|-------|-------------------------|
| App | Promote previous deployment (doc **31**) |
| DB | Snapshot before first `migrate deploy` on Neon staging branch |
| Catalog | Re-**PUBLISH** only with PO approval (records not deleted) |

**Current:** rollback N/A — **no cloud staging deployment executed**.

---

## 12. Remaining defects / blockers

| ID | Severity | Item |
|----|----------|------|
| STG-01 | **P0** | No Vercel staging URL / deploy artifact |
| STG-02 | **P0** | No Neon staging database URL in approved env |
| STG-03 | **P0** | `git push` + credentials required to ship RC |
| STG-04 | **P0** | Razorpay **test** keys + webhook on staging |
| STA-01 | **P2** | Cache invalidation after catalog unpublish |
| STG-05 | **P1** | Gates D, E, F not executed on HTTPS staging |

---

## 13. Final production release recommendation

**Do not approve production deployment.**

**Next steps (PO / DevOps):**

1. Create Neon **staging** branch; snapshot; set staging-only `DATABASE_URL` / `DIRECT_URL` on Vercel **Preview/Staging** project.  
2. Approve **commit + push** of RC tree; run `vercel-build` on staging.  
3. Set staging env: unique `AUTH_SECRET`, `CRON_SECRET`, `rzp_test_*`, `RAZORPAY_WEBHOOK_SECRET`, `RESEND_*`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_GTM_ID`, deployment protection, `noindex`.  
4. Run catalog unpublish on **staging DB**; **revalidate** caches; verify URLs.  
5. Execute Gates **D → E → F** and doc **35** §10 regression on staging URL.  
6. Publish doc **36** addendum with real staging URL and gate results → then **STAGING VERIFIED — READY FOR PRODUCTION APPROVAL** (separate PO gate).

---

## 14. Evidence index (sanitized)

- `qa-evidence/staging-prep/razorpay-test-catalog-unpublish.json`
- `qa-evidence/staging-acceptance/catalog-visibility.json`
- `qa-evidence/staging-prep/staging-prep-http-verify.json`
- `qa-evidence/rc-3101/rc-3101-results.json` (historical RC)
- `qa-evidence/staging-prep/consent-375-after.png`

---

## Status

**STAGING BLOCKED — REMAINING ISSUES DOCUMENTED**

Await **separate PO approval** for production deployment after cloud staging gates close.