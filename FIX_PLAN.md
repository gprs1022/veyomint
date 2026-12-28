# Veyomint — Regression fix plan (`FIX_PLAN.md`)

**Tied to audit:** `BUGS.md` @ branch `feat/design`, SHA `3d4c81b` (2026-12-28)  
**Goal:** Ship `feat/design` safely after fixes + re-verification. No code changes in this document.

---

## Release blockers (fix before prod merge)

### FIX-002 — `REG-002` Store fulfillment idempotency

| Field | Detail |
|--------|--------|
| **Bug** | [REG-002](BUGS.md#reg-002--store-order-fulfillment-race-duplicate-licenses) |
| **Proposal** | Mirror Academy pattern: `SELECT … FOR UPDATE` on `storeOrder`, or conditional `updateMany` where `status = PENDING`; only create licenses if transition wins; unique constraint on `(orderId, assetId)` for licenses if not present |
| **Files** | `src/modules/store/store.service.ts`; optional migration for license uniqueness |
| **Dependencies** | Prisma transaction semantics; Razorpay verify + webhook callers unchanged |
| **Effort** | **M** (4–8h) + **S** test harness |
| **Regression (Roman Hinglish)** | Sandbox payment ke baad verify ko **do baar** aur webhook ko **ek baar** chalao — buyer ko **sirf ek license set** mile, coupon count **+1** ho |

**Hypothesis:** Race only under concurrent verify+webhook; single path may mask bug in manual QA.

---

### FIX-003 — `REG-003` Logout clears domain session cookie

| Field | Detail |
|--------|--------|
| **Bug** | [REG-003](BUGS.md#reg-003--logout-may-not-clear-domain-scoped-session-cookie-production-sso) |
| **Proposal** | Reuse `buildSessionCookieOptions()` (or shared clear helper) on logout `cookies.set` with `maxAge: 0` and matching `domain` / `path` / `secure` / `sameSite` |
| **Files** | `src/app/api/auth/logout/route.ts`, `src/lib/auth/session.ts` |
| **Dependencies** | `AUTH_COOKIE_DOMAIN` in production |
| **Effort** | **S** (1–2h) |
| **Regression (Roman Hinglish)** | `veyomint.com` par login karke logout karo, phir `store.veyomint.com` kholo — **Sign in** dikhna chahiye, dashboard nahi |

---

### FIX-004 — `REG-004` Strip paid lesson URLs from public course query

| Field | Detail |
|--------|--------|
| **Bug** | [REG-004](BUGS.md#reg-004--public-course-payload-includes-videourl-for-all-lessons) |
| **Proposal** | In `getPublishedCourseBySlug`, omit `videoUrl` from public select; add `getEnrolledCourseWorkspace` (or gated API) as sole source for playback URLs; optionally expose `videoUrl` only when `isFreePreview === true` via SQL/projection |
| **Files** | `src/modules/academy/academy.repo.ts`, `src/app/academy/courses/[slug]/page.tsx`, `AcademyCourseCurriculum.tsx` |
| **Dependencies** | Preview lessons must still play for guests |
| **Effort** | **M** (3–6h) |
| **Regression (Roman Hinglish)** | Bina login course page kholo — network response mein paid lesson ki **videoUrl** na ho; preview lesson link kaam kare |

**Hypothesis:** Leak severity depends on whether `videoUrl` values are secret signed URLs or public CDN paths — treat as high until proven otherwise.

---

## High-impact regressions (same release train)

### FIX-001 — `REG-001` Dark-only copy on homepage

| Field | Detail |
|--------|--------|
| **Bug** | [REG-001](BUGS.md#reg-001--homepage-how-we-work-still-advertises-lightdark-ui) |
| **Proposal** | Update `METHODOLOGY_STAGES[2].desc` to dark-only accessible tokens wording (align `DESIGN.md`) |
| **Files** | `src/app/(public)/page.tsx` |
| **Effort** | **XS** (15 min) |
| **Regression (Roman Hinglish)** | Homepage **How we work → Design** par **Light/Dark** text nahi dikhna chahiye |

**Full dark-only track:** [docs/24-DARK-MODE-ONLY-FIX-PLAN.md](docs/24-DARK-MODE-ONLY-FIX-PLAN.md) (deploy, copy, `dark:` Tailwind cleanup, docs, verification).

---

### FIX-006 — `SUS-001` Server-side validate `marketing_trust` on settings PUT

| Field | Detail |
|--------|--------|
| **Bug** | SUS-001 |
| **Proposal** | When `key === 'marketing_trust'`, parse `value` with `marketingTrustSchema` in `route.ts` before upsert |
| **Files** | `src/app/api/admin/settings/route.ts`, `src/modules/admin/admin.schema.ts` (optional narrowed schema) |
| **Effort** | **S** (1–2h) |
| **Regression (Roman Hinglish)** | Admin invalid testimonial (short quote) save kare — API **400** de, public site empty trust par mat jaye silently |

---

### FIX-007 — `SUS-006` Store webhook parity

| Field | Detail |
|--------|--------|
| **Bug** | SUS-006 |
| **Proposal** | Validate amount/currency vs `storeOrder`; mark store orders failed on `payment.failed`; idempotent provider event store for store |
| **Files** | `src/modules/billing/webhook.service.ts` (or store module) |
| **Effort** | **M** |
| **Regression (Roman Hinglish)** | Failed Razorpay payment ke baad store order **PENDING** se stuck na rahe; galat amount capture fulfill na kare |

---

## Remaining issues (next sprint)

| Fix ID | Bug | Proposal | Effort |
|--------|-----|----------|--------|
| FIX-008 | SUS-002 | Read `reset=1` on login; show success alert | XS |
| FIX-009 | SUS-003 | Complete tab ARIA on `HomeInquirySection` | S |
| FIX-010 | SUS-004 | Load creative WhatsApp from CMS `contact` or site settings | S |
| FIX-011 | SUS-005 | Derive animation track count from `getPublishedCourses()` | S |
| FIX-012 | SUS-007 | Orders tab in `AdminStoreClient` + honest metrics | M |
| FIX-013 | SUS-008 | WebP derivatives + tighter `sizes` on creative backdrop | M–L |
| FIX-014 | SUS-009 | Remove or implement Google account linking copy | M |

---

## Deploy / environment (no code)

| Item | Action |
|------|--------|
| **BLK-001** local 500 | Stop all `next dev`; delete `.next`; single `npm run dev`; re-run browser QA |
| **Production drift** | Merge `feat/design` → `main`; confirm Vercel deploy SHA `3d4c81b+`; post-deploy smoke |
| **CMS** | After deploy, set testimonial **Studio filter** + **PUBLISHED**; save marketing trust |
| **Prod ops** | `health/ready` 503 on live smoke — investigate DB/Resend before go-live traffic |

---

## Suggested implementation order

1. FIX-002 + FIX-003 + FIX-004 (money + auth + gating)  
2. FIX-001 + FIX-006 (quick trust/copy + CMS integrity)  
3. FIX-007 (webhook hardening)  
4. Deploy → full browser matrix on **staging/preview**  
5. FIX-008–014 as backlog  

---

## Release acceptance criteria (after fixes)

- [ ] `npm run check` and `npx next build` green on CI  
- [ ] `npx prisma migrate status` up to date on Neon (no pending migrations)  
- [ ] Local browser: `/`, `/services/technology`, `/services/creative`, `/academy`, `/#inquiry` (both tabs), CMS testimonials visible when published  
- [ ] Store: concurrent verify simulation test added and passing  
- [ ] Academy: anonymous course page network inspection shows **no** paid `videoUrl`  
- [ ] Logout: signed out on main + store host when `AUTH_COOKIE_DOMAIN` set  
- [ ] Production read-only: no light-mode toggle; new landings live; `health/ready` 200  
- [ ] `npm run test:e2e` green (or documented skip with ticket)  
- [ ] `npm run qa:smoke` completes without ECONNRESET (or run against preview URL)

---

## Tests to rerun after fixes

```powershell
npm run check
npx next build
npm run test:e2e
$env:QA_BASE_URL='http://localhost:3000'
npm run qa:account
npm run qa:smoke
```

Manual Roman Hinglish scenarios:

1. **Admin CMS:** Marketing trust mein testimonial **Technology only** + **PUBLISHED** save karo — homepage aur tech landing par dikhe, creative par na dikhe (agar BOTH nahi hai).  
2. **Home inquiry:** Software aur Creative studio tabs switch karke alag form aur WhatsApp copy verify karo.  
3. **Student:** Bina enroll course page — paid video link UI aur payload dono check karo.

---

*End of fix plan — implementation is a separate task from this audit.*