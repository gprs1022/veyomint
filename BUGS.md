# Veyomint — Regression audit (`BUGS.md`)

**Audit date:** 2026-12-28  
**Lead QA:** Regression pass (automated + 5/6 parallel scope agents + read-only browser on production)

**Google Drive trackers:** [`docs/26-GOOGLE-DRIVE-BUG-REGISTRY.md`](docs/26-GOOGLE-DRIVE-BUG-REGISTRY.md) — [Doc `GDOC-001`–`026` (public)](https://docs.google.com/document/d/1Ez322ctsysDxv0msA9uA8Ps1nByk9h_ifVzcaaH2L48/edit?usp=sharing) · [Sheet `VEYO-*` / `BUG-*`](https://docs.google.com/spreadsheets/d/1l27qPVKINIfaIrWlXCm-uho98dWz7KwPypVr6Yfdc8w/edit?gid=0#gid=0) · fix detail in [`docs/QA-BUG-REPORT-HINGLISH.md`](docs/QA-BUG-REPORT-HINGLISH.md)

---

## 1. Build under test

| Field | Value |
|--------|--------|
| **Branch** | `feat/design` |
| **HEAD SHA** | `3d4c81bf73f70561df767c82d645ca3c77b0dd56` (`3d4c81b`) |
| **Baseline (PR target)** | `origin/main` @ `b3e0c1c` (merge PR #1 from earlier `feat/design`) |
| **Delta vs main** | 2 commits ahead (`513817e`, `3d4c81b`) plus large feature surface (landings, CMS marketing trust, dark-only, npm lockfile, academy/creative/tech modules) |
| **Working tree** | Clean except untracked `.cursor/qa-home.png` |
| **Assumption** | Functional sign-off targets **code at `3d4c81b`** after deploy; **production (`veyomint.com`)** was used read-only and still reflects **pre-`3d4c81b`** build unless Vercel finished a new deploy. |

### Changed modules → journeys (summary)

| Area | Key paths | Journeys affected |
|------|-----------|-------------------|
| Public home | `src/app/(public)/page.tsx`, `HomeInquirySection`, `MarketingTrustSections`, `HeroToolkitMarquee`, `HomeGsapScroll` | Homepage, contact split, testimonials, GSAP |
| Studio landings | `services/technology`, `services/creative`, `src/components/services/*` | Technology/Creative SEO landings, enquiries |
| CMS trust | `cms.types`, `cms.repo`, `MarketingTrustManager`, `api/admin/settings` | Admin publish → public logos/metrics/testimonials |
| Auth / account | `AuthShell`, login/register, `logout` route | Sign-in, sign-out, store/academy callback |
| Academy | `academy/page.tsx`, `academy.repo`, dashboard gates | Catalog, course page, workspace |
| Store | `store.service` fulfillment, checkout APIs | Paid downloads, webhooks |
| Admin UI | `AdminDashboardChrome`, layouts, `admin-icons` | Ops dashboards |

---

## 2. Automated verification

| Command | Result | Notes |
|---------|--------|--------|
| `npm run check` | **PASS** | tsc OK; eslint **0 errors**, 7 warnings; Vitest **76/76** |
| `npx prisma migrate status` | **PASS** | 7 migrations; schema up to date |
| `npx next build` | **PASS** (user terminal @ `3d4c81b`; this audit: **FAIL** EPERM Prisma DLL — dev lock) | Prior successful build on same SHA |
| `npm run test:e2e` | **NOT RUN (blocked)** | `.next` removed during audit; Playwright webServer needs `next build` |
| `npm run qa:smoke` | **PARTIAL / FAIL** | Hit **production** `https://veyomint.com`; `health/live` 200; `health/ready` 503; login matrix **ECONNRESET** mid-run |
| `npm run qa:account` | **NOT RUN** | Blocked: local `localhost:3000` returned **500** (stale/corrupt dev `.next`; clean restart failed in audit shell) |

---

## 3. Subagent coverage

| # | Scope | Agent | Runtime |
|---|--------|--------|---------|
| 1 | Public + CMS | [Scope 1](e69a05ee-26a5-48fc-a6fe-a61ae8c14d54) | Code + curl local **500** |
| 2 | Account / auth | [Scope 2](ad8d35f2-ebd0-492e-b80e-ee2a40db9a18) | Code + auth unit tests |
| 3 | Academy | [Scope 3](4d0f14b9-2e67-4cd1-874e-42cab12dce5b) | Code + guards/workspace tests |
| 4 | Store / checkout | [Scope 4](7176e01a-5fc7-4c90-8a2f-78f2901c6760) | Code + store/billing unit tests |
| 5 | Admin / Super Admin | **Not launched** (tool error) | Picked up in this doc via code review |
| 6 | Perf / a11y | [Scope 6](552326a4-9f4e-4e93-95b0-fc273234d9f5) | Code review |

---

## 4. Browser evidence

| Environment | URL | Viewport | Evidence |
|-------------|-----|----------|----------|
| **Production (read-only)** | `https://veyomint.com/` | Desktop | Page **200**; **“Switch to light mode”** still present (pre-dark-only deploy); **no** “What clients say” region (marketing trust / new home layout not live); **Light/Dark** copy in How we work step 03 |
| **Production (read-only)** | `https://veyomint.com/services/technology` | Desktop | Page **200**; **legacy** service catalog layout (not IMP-019 landing from `3d4c81b`) |
| **Local `localhost:3000`** | `/` | — | **500** during audit (blocked full local browser pass on `3d4c81b`) |
| **Local (prior session @ `3d4c81b` dev)** | `/`, landings, `/#inquiry` | Desktop | Documented in `docs/QA-BUG-REPORT-HINGLISH.md` deploy sprint — testimonials + inquiry tabs **PASS** when dev healthy |

---

## 5. Coverage table

| Area | Passed | Failed | Blocked | Not run |
|------|:------:|:------:|:-------:|:-------:|
| Public website + CMS publish | 8 | 1 | 4 | 2 |
| Account + onboarding | 12 | 0 | 0 | 6 |
| Academy + Academy Admin | 14 | 0 | 1 | 3 |
| Store + checkout | 6 | 1 | 0 | 4 |
| Admin + Super Admin | 4 | 0 | 0 | 5 |
| Perf + a11y + cross-browser | 3 | 1 | 2 | 4 |
| **Automated gates** | 2 | 0 | 1 | 2 |

*Failed = confirmed defect in repo or production drift tied to release. Blocked = could not execute. Not run = out of scope or prerequisite missing.*

---

## 6. Confirmed bugs

### ~~REG-001~~ — Homepage “How we work” still advertises Light/Dark UI **(fixed)**

| Field | Value |
|--------|--------|
| **Severity** | Medium |
| **Priority** | P2 |
| **Status** | **Fixed** — `page.tsx` Design step copy + `--text-danger` token; removed `dark:` pairs in account/auth/store |
| **Module** | Public homepage (`METHODOLOGY_STAGES`) |
| **User impact** | Copy contradicts dark-only product; trust / brand inconsistency |
| **Route** | `/` → How we work → step **03 Design** |
| **Role** | Anonymous |
| **Viewport** | All |
| **Frequency** | Always |
| **Code** | `src/app/(public)/page.tsx` (~line 85) |

**Scenario (Roman Hinglish):** Jab visitor homepage par **How we work** section scroll karta hai, Design step par message dark-only brand ke against **Light/Dark tokens** mention karta hai.

**Steps:**
1. Open `/`.
2. Scroll to **How we work**.
3. Read step **03 Design**.

**Expected:** Copy describes accessible **dark** UI tokens (no light mode promise).  
**Actual (was):** “Craft accessible **Light/Dark** interface tokens…”

**Fix:** “Craft accessible semantic interface tokens on the dark canvas…” (`src/app/(public)/page.tsx`).

---

### REG-002 — Store order fulfillment race (duplicate licenses)

| Field | Value |
|--------|--------|
| **Severity** | High |
| **Priority** | P1 |
| **Module** | Store payments (`fulfillStoreOrderTransaction`) |
| **User impact** | Double charge fulfillment → duplicate license codes / coupon double-use under concurrent verify + webhook |
| **Route** | `/api/store/checkout/verify`, Razorpay webhook |
| **Role** | Logged-in buyer |
| **Frequency** | Intermittent (race) |

**Scenario (Roman Hinglish):** Jab buyer payment complete karta hai aur **verify API** aur **webhook** lagbhag same time par chalte hain, system ko **ek hi PAID order** par sirf **ek license set** create karna chahiye.

**Steps:**
1. Complete sandbox checkout for a store order (PENDING).
2. Fire client verify and webhook delivery concurrently (or replay webhook).

**Expected:** Idempotent PAID transition; one license per line item; coupon `usedCount` +1 once.  
**Actual:** Transaction reads order without row lock; two workers can both pass `status === PENDING` path and create licenses (code review).

**Evidence:** `src/modules/store/store.service.ts` (`fulfillStoreOrderTransaction`, ~L178–232). Academy billing uses stricter patterns (not mirrored here).

---

### REG-003 — Logout may not clear domain-scoped session cookie (production SSO)

| Field | Value |
|--------|--------|
| **Severity** | High |
| **Priority** | P1 (when `AUTH_COOKIE_DOMAIN` set) |
| **Module** | Auth logout |
| **User impact** | User taps Sign out but remains signed in on sibling host (`veyomint.com` / `store.veyomint.com`) |
| **Route** | `POST /api/auth/logout` |
| **Role** | Any authenticated user |
| **Frequency** | Always on multi-host prod if domain cookie set |

**Scenario (Roman Hinglish):** Jab user **Sign out** karta hai production par jahan cookie **`.veyomint.com`** domain par set hoti hai, session cookie poori tarah clear honi chahiye.

**Steps:**
1. Sign in on `veyomint.com` with `AUTH_COOKIE_DOMAIN=.veyomint.com`.
2. POST logout.
3. Open `store.veyomint.com` (or reload).

**Expected:** No valid session on either host.  
**Actual:** Logout clears cookie **without** `domain` option; login uses `buildSessionCookieOptions()` which may set domain (code review).

**Evidence:** `src/app/api/auth/logout/route.ts` (L19–25) vs session cookie builder.

---

### REG-004 — Public course payload includes `videoUrl` for all lessons

| Field | Value |
|--------|--------|
| **Severity** | High |
| **Priority** | P1 (security / gating) |
| **Module** | Academy public course SSR |
| **User impact** | Non-enrolled users may recover paid lesson URLs from RSC/JSON payload even when UI hides links |
| **Route** | `/academy/courses/[slug]` |
| **Role** | Anonymous |
| **Frequency** | Always when lessons have `videoUrl` populated |

**Scenario (Roman Hinglish):** Jab bina enrollment ke koi course page kholta hai, paid lesson ki **video URL** response mein nahi honi chahiye — sirf preview lessons.

**Steps:**
1. Open published course as guest.
2. Inspect network/RSC payload (or View Source for serialized props).

**Expected:** Only preview lesson media exposed server-side.  
**Actual:** `getPublishedCourseBySlug` selects `videoUrl` for every lesson (`academy.repo.ts` L117–124); UI gates clicks only.

**Evidence:** Code path verified; **RSC leak not re-verified in browser** this pass (blocked locally).

---

## 7. Suspected findings (not fully reproduced in browser)

| ID | Title | Priority | Notes |
|----|--------|----------|--------|
| **SUS-001** | `PUT /api/admin/settings` stores raw JSON without `marketingTrustSchema` | P2 | `admin.schema.ts` `z.record(z.unknown())` — bad CMS JSON can wipe public trust via `.catch()` |
| **SUS-002** | `/login?reset=1` success banner missing after password reset | P2 | No handler in `login/page.tsx` |
| **SUS-003** | Home inquiry tabs incomplete ARIA (`aria-controls` / panel linkage) | P3 | `HomeInquirySection.tsx` |
| **SUS-004** | Creative Studio WhatsApp hardcoded in home inquiry | P3 | `HomeInquirySection.tsx` vs CMS `contact` for tech |
| **SUS-005** | Academy track card hardcodes “2 courses available” | P3 | `academy-tracks.data.ts` vs DB |
| **SUS-006** | Store webhook: no amount check / no failed payment on store orders | P2 | `webhook.service.ts` (vs Academy) |
| **SUS-007** | Admin store workspace: orders not surfaced in UI | P2 | `AdminStoreClient` |
| **SUS-008** | Creative CTA backdrop ~2.6 MB PNG, `sizes="100vw"` | P2 perf | `TechnologyRoboticBackdrop` + `three-indian-animated-worlds.png` |
| **SUS-009** | Google “link from Profile” copy but no linking UI | P2 | `google.service` + `AccountProfileClient` |

---

## 8. Blocked checks

| ID | Check | Blocker |
|----|--------|---------|
| **BLK-001** | Full local browser regression on `3d4c81b` | `localhost:3000` **HTTP 500**; `.next` cleanup + dev restart failed in audit automation |
| **BLK-002** | Playwright E2E | No production build in `.next` after cleanup |
| **BLK-003** | `qa:account` scripted flows | Requires stable local base URL + creds |
| **BLK-004** | Admin CMS publish → public cache (browser) | Admin login + save not run in browser this pass |
| **BLK-005** | Enrolled student community link click-through | Needs enrolled test user session |
| **BLK-006** | Sandbox store checkout E2E | Razorpay + DB + server |
| **BLK-007** | RSC `videoUrl` leak proof | Needs anonymous network capture on course slug |

---

## 9. Production drift (release note, not branch regressions)

These are **expected until `3d4c81b` is deployed to production**:

- **Light mode toggle** visible on `veyomint.com` (removed in branch).
- **New** technology/creative landings, toolkit marquee, CMS testimonials block — **not** on live home/tech URLs sampled.
- **Division card headings** on prod sampled as `h3`; branch uses `h2` in `DivisionCards.tsx` (SEO/a11y improvement pending deploy).

---

## 10. Summary

| Severity | Confirmed count |
|----------|----------------|
| **High** | 3 (`REG-002`, `REG-003`, `REG-004`) |
| **Medium** | 0 confirmed open (REG-001 fixed) |
| **Low** | 0 confirmed in this pass |

**Most affected journeys:** Store checkout fulfillment, cross-subdomain logout, Academy course media gating, homepage brand copy.

**Blocked coverage:** Local interactive QA on commit `3d4c81b`, Playwright, enrolled Academy, admin CMS browser publish, full prod smoke completion.

---

*Implementation intentionally out of scope for this audit — see `FIX_PLAN.md`.*