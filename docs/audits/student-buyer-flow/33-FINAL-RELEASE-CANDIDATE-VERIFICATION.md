# 33 — Final Release Candidate Verification

**Date:** 2027-01-02  
**Prior baseline:** `08a48972` (`feat/design`) — IMP-028  
**Verified release candidate (Git):** `535e3c6` on branch **`release/student-buyer-rc`**  
**Repository:** `https://github.com/gprs1022/veyomint`  
**Pushed:** 2027-01-02 (local SSH); remote `origin/release/student-buyer-rc` HEAD matches `535e3c6f681888603f63ca302565320cbdf51e0e`  
**Production:** Push to RC branch only — **not** merged to `main`; production deploy **not** authorized by this step.

---

## Gate summary

| Gate | Result | Notes |
|------|--------|-------|
| A — Auth artifact security | **PASS (remediated)** | Ignore rules added; cookies redacted from evidence |
| B — Clean RC runtime | **PASS** | `gate-b-clean-runtime.json`; server **running :3100** |
| C — Accessibility | **PASS** | NEW-QA-003/004 reconciled in source |
| D — Razorpay test-mode E2E | **BLOCKED** | Active app env not verified for safe test-mode checkout this pass |
| E — Register / forgot-password | **PARTIAL** | Vitest `auth-verification` + schema; no live mail UI run |
| F — GTM consent runtime | **PARTIAL** | Local P5-007 @375×812 after bottom anchor; staging sign-off pending |
| G — Performance / deploy | **PASS (review)** | Build budgets + docs 30–31; no field metrics |

---

## Gate A — Authentication artifact security

**Finding (remediated):** `storage-*.json` under `qa-evidence/phase5/` previously held live session cookie values (working tree only).

**Actions taken (no commit):**

- `.gitignore`: `/playwright/.auth/`, `/docs/audits/**/storage-*.json`
- `scripts/qa-phase5-write-playwright-storage.mjs` → writes **`playwright/.auth/`**
- Evidence `storage-*.json` replaced with **sanitized stubs** (no secrets)
- `git ls-files`: **no** storage auth files tracked
- `git log`: storage files **never committed** on this branch

**Recommendation:** If cookie files were copied externally, **revoke sessions** for affected seed users via admin or password rotate script. No git history rewrite performed.

---

## Gate B — Clean release candidate runtime

1. Removed `.next/`
2. `npx next build` — **PASS**
3. `npx next start -p 3100` — **running** for Antigravity / PO acceptance
4. Probe — all sampled routes **200**, chunks **application/javascript**

Hydration / ChunkLoadError: **not reproduced** on probed public routes (HTML includes `/_next/static` assets).

---

## Gate C — Accessibility reconciliation

| Route | Component | Labeled inputs | Status |
|-------|-----------|----------------|--------|
| `/account/profile` | `AccountProfileClient` | 9/9 `htmlFor` + `id` | **Closed** |
| `/account/settings` | `StudentProfileClient` security | 3 password + revoke `htmlFor` | **Closed** |
| Academy workspace support | `StudentWorkspaceInteractive` | subject/message `sr-only` labels | **Closed** |
| `/academy/profile` name/phone | `StudentProfileClient` | **Fixed** `htmlFor` + `id` | **Closed** |
| Lesson checkboxes | wrapped `<label><input>` | implicit association | **OK** |

**Changed:** `StudentProfileClient.tsx` (name, phone labels only).

Full WCAG: **not claimed**.

---

## Gate D — Razorpay test-mode acceptance

| Check | Status |
|-------|--------|
| Unit verify / webhook invalid signature | **PASS** (Vitest) |
| Sandbox checkout UI (academy + store) | **NOT RUN** |
| Webhook duplicate/idempotency live | **NOT RUN** |

**Blocker:** Safe test-mode E2E requires `RAZORPAY_KEY_ID` / secret in **test** mode on an isolated run. Local `.env` maps checkout to **live-mode key ids**; executing checkout would violate “no real payments” gate.  

**Plan:** On staging, set test keys only → run `docs/30-PAYMENT-LIVE-TEST-SCENARIOS.md` subset (success, fail, duplicate webhook).

Fixture PAID rows ≠ gateway proof (unchanged).

---

## Gate E — Registration & password recovery

| Check | Status |
|-------|--------|
| `registerSchema` / API contract | **PASS** (`auth-schema.test.ts`) |
| Email verify before login | **PASS** (`auth-verification.test.ts`) |
| Forgot-password / reset UI | **NOT RUN** (no safe mail sink configured) |
| Disposable mailbox E2E | **BLOCKED** |

---

## Gate F — GTM consent & logo

| Check | Status |
|-------|--------|
| CSS mobile banner offset | **Merged** (Phase 5) |
| Runtime banner + overlap @320–390 | **BLOCKED** (staging) |
| Logo preload | **Mitigated** (`priority` on `/` only) — verify on clean `/login` in Antigravity |

Do **not** pass consent runtime based on CSS alone.

---

## Gate G — Performance & deployment

- **Build:** First Load JS per route — see latest `next build` output (report 29).
- **Lighthouse / CWV:** **Not measured** (no invented scores).
- **Deploy / rollback:** Confirmed against README + doc **31** (Vercel + Neon, `vercel-build`, promote rollback).

---

## Independent acceptance (Antigravity)

**Prepared:** `http://127.0.0.1:3100` production mode, clean `.next` build.

**Checklist:** `/`, `/login`, `/academy`, `/store`, authenticated routes (use `playwright/.auth` after `qa-phase5-write-playwright-storage.mjs`), billing, no chunk/hydration errors.

Preserve Phase 4 fixture evidence; **do not** repeat password rotation.

---

## Remaining production blockers

1. **GATE-D** — Razorpay test-mode (or staging) checkout + webhook smoke  
2. **GATE-F** — GTM consent visual on staging/production  
3. **GATE-E** — Forgot-password / reset with real mail provider on staging  
4. **PO** — Sign doc **30** after staging gates  

---

## Changed files (acceptance pass)

- `.gitignore`
- `src/components/academy/StudentProfileClient.tsx`
- `scripts/qa-phase5-write-playwright-storage.mjs`
- `e2e/phase5-final-regression.spec.ts` (auth path)
- `scripts/qa-gate-b-chunk-probe.mjs`
- `docs/audits/student-buyer-flow/33-*.md`, `qa-evidence/phase5/gate-b-clean-runtime.json`, sanitized storage stubs

---

## Evidence (sanitized)

- `qa-evidence/phase5/gate-b-clean-runtime.json`
- `qa-evidence/phase5/automated-checks.json`
- `qa-evidence/phase5/playwright-results.json` (Phase 5 regression)
- Historical: `phase4-fixtures/`, `phase41/`, `phase4-verify/`

---

## Final decision

Superseded for staging-prep details by doc **35**.

**READY FOR CONTROLLED STAGING DEPLOYMENT** (production gates D/E/F + catalog unpublish still pending).

**Staging execution:** doc **35** §14–18 (deployment plan, env **names only**, Gates D/E/F playbooks). **Await PO approval** before deploy.

Production release requires PO approval **after** Gates D, E, and F on an authorized staging environment. No deploy performed.

### RC acceptance baseline (doc **34** + engineering fixes)

160/160 tests, production build pass, Phase 5 83/1 skip, 77/77 overflow, rc-3101 public/auth/redirect/MIME/chunk/hydration checks pass. Post-doc-35 source fixes: consent overlap, nested `<main>`, enrollment fixture — re-verify on staging only (not full audit repeat).