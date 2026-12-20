# 12 — Veyomint-Final execution plan

**Authority:** [Veyomint-Final.md](./Veyomint-Final.md) is the product and implementation spec for accounts, access, Google sign-in, and payment hardening.  
**Baseline:** Phases **0–5** in [06-IMPLEMENTATION-PLAN.md](./06-IMPLEMENTATION-PLAN.md) are **done** (platform, Academy, Store, admin, local E2E).  
**This plan:** Phases **A–F** below — build only after each gate passes. Do not start the next phase until the current one is verified.

**Rollout order** (from Final §10 delivery order):

1. Role migration + verify existing access (A, then smoke on prod/staging counts).  
2. Signup interests + login destinations **together** (B).  
3. Personal vs staff split + migration rehearsal (C).  
4. Manage Access (D).  
5. Google sign-in (E) — after staff password exception is documented in UI.  
6. Payment & concurrency (F) — can overlap late C/D only if staffed; do not ship store verify laxity past F.

---

## Principles (do not break)

| Rule | Source |
|------|--------|
| `customerRole` is **interest only** — never gates downloads, classrooms, or admin | Final §08 invariants |
| Access: Store = orders/licenses; Academy = `ACTIVE` enrollments; Staff = `role` + `staffAcademyId` | Final §08 |
| Public signup always `USER`; staff only via Super Admin | Final §08 |
| Zod at boundaries; `requireAdmin()` / enrollment gates unchanged in spirit | AGENTS.md |
| Smallest complete diff per phase; no speculative features | Ponytail + Final scope |

---

## Phase A — Schema & migration (no UX change)

**Goal:** Database ready for `USER`, `CustomerRole`, `staffAcademyId` without changing what users see.

### Deliverables

1. **Prisma**
   - `UserRole`: `USER`, `ACADEMY_ADMIN`, `SUPER_ADMIN` (remove `STUDENT`).
   - `CustomerRole`: `BUYER`, `STUDENT`, `BOTH`; nullable `User.customerRole`.
   - `User.staffAcademyId` + relation to `Academy`; index `(staff_academy_id, role)`.
   - Update [03-POSTGRES-SCHEMA.md](./03-POSTGRES-SCHEMA.md) to match.

2. **SQL migration**
   - Rename enum value `STUDENT` → `USER` on `users.role` (recreate `user_role` enum pattern like `0003`).
   - Map `announcements.target_role` `STUDENT` → `USER` if present.
   - Backfill `staff_academy_id = academy_id` for `ACADEMY_ADMIN`.
   - Backfill `customer_role` from paid `store_orders` + active enrollments in active academies (`BOTH` / `BUYER` / `STUDENT` / else `NULL`).
   - **Do not** mass-clear `academy_id` on learners in A (C/doc reconciliation).

3. **Codegen only (optional in A)**
   - `pnpm prisma generate` so types exist; app code may still compile against `USER` in **Phase B** in the same PR as B if you keep A deploy-only on staging.

### Out of scope (Phase A)

- Register UI, `/account`, `resolvePostLoginPath`, Google, Manage Access, payment fixes.

### Verification gate A

- [ ] `prisma migrate deploy` on **staging** clone of production data.  
- [ ] Row counts: `users`, `enrollments`, `store_orders` unchanged except role enum remap.  
- [ ] All `ACADEMY_ADMIN` rows have `staff_academy_id` set.  
- [ ] Sample queries: no user lost `ACADEMY_ADMIN` / `SUPER_ADMIN`.  
- [ ] Production deploy: maintenance window or blue/green; **revert migration** runbook written.

### Suggested PR

- Single PR: `migration + schema + docs/03` only.

---

## Phase B — Signup interests + post-login routing

**Goal:** New accounts choose Buyer / Student / Both; login lands on the right surface; interests API for profile.

### Deliverables

1. **API**
   - `POST /api/auth/register`: Zod body with required `customerRole`; server sets `role: USER`; reject staff fields; `BUYER` → `academyId: null`; carry `customerRole` through verification.
   - `PATCH /api/account/interests`: `requireUser()`; updates only `customerRole`.
   - Contracts in [04-API-AND-SECURITY-CONTRACTS.md](./04-API-AND-SECURITY-CONTRACTS.md).

2. **Auth service**
   - Replace `registerStudent` → `registerUser` (or equivalent).
   - `src/lib/auth/post-login.ts`: `resolvePostLoginPath` per Final §08 pseudocode.
   - Wire: `POST /api/auth/login`, optional verify-email success redirect (if auto-login added later).

3. **UI**
   - `RegisterForm`: three interest cards; preselect from `callbackUrl` (`/store*` → Buyer, `/academy*` → Student).
   - Thin `src/app/account/page.tsx`: CTAs to `/academy/dashboard`, `/store/account`, link to My interests.
   - `academy/profile`: My interests control → interests API.
   - `middleware.ts`: protect `/account`; `noindex`.

4. **Replace `STUDENT` in code**
   - Grep `UserRole.STUDENT` / `"STUDENT"` → `USER` where it means “customer”.
   - `getRoleHomePath` / login default: staff unchanged; customers use `resolvePostLoginPath`.

5. **Tests**
   - Vitest: register rejects staff in body; interests PATCH; `resolvePostLoginPath` matrix (callback, staff, buyer-only, enroll-only, both, empty).
   - Update `guards.test.ts`, `auth-verification.test.ts`.

6. **Docs**
   - `AGENTS.md`, `02-SYSTEM-ARCHITECTURE.md`: `USER` + `customerRole` language.

### Verification gate B

- [ ] Final §10 rows: new Buyer/Student/Both signup; signup staff role rejected; callback from store checkout.  
- [ ] `tsc`, `lint`, `vitest`, `playwright` green.  
- [ ] Legacy users: login still works; `NULL` customerRole → sensible `/account` path.

### Suggested PR

- Depends on A merged/deployed: **B = app + tests + docs** (can be one PR).

---

## Phase C — Staff split (`staffAcademyId`)

**Goal:** Academy Admin tenant scope from `staffAcademyId`; rosters from **enrollments**, not `role + academyId`.

### Deliverables

1. **Session**
   - Load `staffAcademy` in `getCurrentSession`; guards use `staffAcademyId` (not personal `academyId`) for `requireAcademyAdmin`.

2. **Academy admin**
   - Student list: users with `enrollment` in tenant academy (include admins who are also learners).
   - `assertUserInAcademy` / update student: membership via enrollment, not `user.academyId` only.
   - `registerStudentInAcademy`: create `USER` + enrollment; do not rely on `role: STUDENT`.

3. **Super Admin**
   - `createAcademyAdminAccount` / update: set `staffAcademyId`; keep `academyId` only if still used for legacy learner link — document in code comment until cleanup.

4. **Header / portals**
   - Staff chrome: **My Account** → `/account` (personal). Work home → `/academy-admin`.

5. **Tests**
   - Final §10: “Learner in A becomes admin of B” (manual + Vitest fixture where feasible).

### Verification gate C

- [ ] Promoted admin can open own class in A (enrollment) and manage B (staff).  
- [ ] Admin student roster shows enrolled users without requiring `academyId` on user row.  
- [ ] No cross-tenant admin API access.

### Suggested PR

- One PR after B stable on staging.

---

## Phase D — Manage Access (Super Admin Users)

**Goal:** Search users, change staff access safely, audit + session revoke.

### Deliverables

1. **API** (Super Admin only)
   - `GET /api/super-admin/users` — paginated email search; minimal fields (identity, `role`, `staffAcademyId`, `customerRole`, `isActive`).
   - `PATCH /api/super-admin/users/[id]/access` — `role`, `staffAcademyId`, `reason`, optimistic version / `updatedAt` conflict.
   - Rules: no self-promotion/removal; last active Super Admin protected; transaction: role, staff, revoke sessions, audit, notification outbox.

2. **UI**
   - Super Admin → **Users** tab; Create Admin duplicate email → “Manage Access” for existing user.

3. **Tests**
   - Last-admin rule; stale PATCH → conflict; session revoked on demotion.

### Verification gate D

- [ ] Final §10 admin move / demote / two admins conflict rows.  
- [ ] Audit log entries for every access change.

---

## Phase E — Google sign-in

**Goal:** GIS popup + `POST /api/auth/google`; link/unlink in profile; no staff via email merge.

### Deliverables

1. **Env:** `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_ID`; `.env.example` + runbook.
2. **Route:** CSRF/nonce, rate limit, server token verify, `OAuthAccount` lookup by `sub`, link-with-consent rules, first-time `USER` + `customerRole`.
3. **UI:** Google button on login/register; Profile link/disconnect; staff rollout exception copy.
4. **Tests:** Returning user, link existing password account, reject staff acquisition via email-only match (Vitest + manual §09 checklist).

### Verification gate E

- [ ] Final §09 Google setup + §10 cart/enrollment preservation scenarios.

---

## Phase F — Payment & concurrency (§09)

**Goal:** Harden Store verify, refunds/licenses, coupon floor, download quota, optional seat hold.

### Deliverables (map 1:1 to Final §09)

| # | Work | Primary touchpoints |
|---|------|---------------------|
| 1 | Store verify: session owner, provider order match, amount/currency | `src/modules/store/*`, verify route |
| 2 | Refund → revoke store licenses; Academy refund path unchanged | billing webhook, `processOrderRefund` |
| 3 | Coupon: reject below ₹1 or explicit free-claim flow | store checkout |
| 4 | Atomic download increment; optional enrollment seat hold | download route, academy checkout |
| 5 | Idempotency / concurrent verify tests | vitest integration |

### Verification gate F

- [ ] Tests in Final §09 “Proposed” sections; Razorpay test mode.  
- [ ] No regression on Academy fulfillment tests from Phase 3.

---

## Cross-phase: acceptance & release

- **Checklist:** Automate what you can from Final §10; remainder in [08-LAUNCH-CHECKLIST.md](./08-LAUNCH-CHECKLIST.md).
- **Before production flags:** Two-academy rehearsal (personal + staff), refund + duplicate payment drills.
- **Stop/recover:** Final §10 “Stop and recover” — pause access edits or checkout if wrong academy or payment/access mismatch.

---

## Suggested timeline & PR map

| Order | Phase | Approx. focus | PRs |
|-------|-------|---------------|-----|
| 1 | A | DB migration | 1 |
| 2 | B | Signup + routing + `/account` | 1 |
| 3 | C | Staff + rosters | 1 |
| 4 | D | Manage Access | 1 |
| 5 | E | Google | 1–2 (env + feature) |
| 6 | F | Payments | 1–2 (verify/refund vs quota/seats) |

Parallel work **not** recommended across A/B without merging A to staging first.

---

## Code index (from Final §08)

| Layer | Paths |
|-------|--------|
| Schema | `prisma/schema.prisma`, `prisma/migrations/*` |
| Auth | `src/modules/auth/*`, `src/lib/auth/guards.ts`, `post-login.ts`, `session.ts` |
| HTTP | `src/app/api/auth/*`, `src/app/api/account/interests/route.ts`, `src/app/api/super-admin/users/*` |
| UI | `AuthForms.tsx`, `register/page.tsx`, `account/page.tsx`, `academy/profile`, `SuperAdminPortalClient.tsx` |
| Academy | `academy-admin.service.ts`, `super-admin.service.ts` |
| Store/Billing | store verify, webhooks, download route |
| Middleware | `src/middleware.ts` |
| Tests | `tests/guards.test.ts`, `auth-verification.test.ts`, new `post-login.test.ts`, Playwright signup flows |

---

## Implementation status (update as you ship)

| Phase | Status |
|-------|--------|
| A–C | **Done (local)** — migration `0006` deployed locally |
| D–F | **Done in code** — see gaps in [13-VEYOMINT-FINAL-COMPLETION-REPORT.md](./13-VEYOMINT-FINAL-COMPLETION-REPORT.md) |

Deploy **migration 0006** on staging/production and run §10 manual QA before prod sign-off.

---

## Related docs to keep in sync

| After phase | Update |
|-------------|--------|
| A | `03-POSTGRES-SCHEMA.md` |
| B | `02-SYSTEM-ARCHITECTURE.md`, `04-API-AND-SECURITY-CONTRACTS.md`, `AGENTS.md` |
| C–D | `11-COMPLETE-BACKEND-MODULES-AND-APIS.md`, `10-COMPLETE-FRONTEND-AND-UI-FLOWS.md` |
| E | `.env.example`, ops runbook in `14-*` if present |
| F | `04-API`, payment runbook, Final §09 status |

---

**Next step for you:** Approve phase order (A → F) or say which phase to start. Implementation should not proceed until you confirm **“start Phase A”** (or adjust scope).