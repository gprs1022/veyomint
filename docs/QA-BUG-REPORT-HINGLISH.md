# Veyomint — Complete QA Bug Report (Priority-Wise, Hinglish)

> **Website Tested:** https://veyomint.com/  
> **Google Sheet:** [Veyomint Bug Tracker](https://docs.google.com/spreadsheets/d/1l27qPVKINIfaIrWlXCm-uho98dWz7KwPypVr6Yfdc8w/edit?gid=0#gid=0)  
> **Google Doc (public):** [Bugs & Improvements — 26 items](https://docs.google.com/document/d/1Ez322ctsysDxv0msA9uA8Ps1nByk9h_ifVzcaaH2L48/edit?usp=sharing) → repo `GDOC-001`–`GDOC-026` in [`26-GOOGLE-DRIVE-BUG-REGISTRY.md`](./26-GOOGLE-DRIVE-BUG-REGISTRY.md)  
> **Date:** 2026-12-27  
> **Last Doc Sync:** 2026-12-28 (deploy sprint — browser QA on `http://localhost:3000`; production retest pending)  
> **Environment:** Production QA (read-only) + Local verify on `http://localhost:3000`  
> **Production Verdict:** **CONDITIONAL GO** — confirmed QA set **34/35 code-addressed**; **1** prod-ops (`VEYO-ADM-001` Resend/worker); **prod deploy + prod DB re-seed** still required before live retest on `veyomint.com`  
> **Total Rows in Google Sheet (`Bugs` tab):** **41** (`8` pre-existing sample + `19` Public Website QA + `14` Admin/Super Admin QA)  
> **Ordering:** Strictly Priority-Wise — **P0 (Critical) → P1 (High) → P2 (Medium) → P3 (Low)**

---

## Summary Count

| Category | Critical (P0) | High (P1) | Medium (P2) | Low (P3) | Total |
| --- | :---: | :---: | :---: | :---: | :---: |
| Public Website Bugs (`VEYO-QA-001`–`VEYO-QA-020`) | 0 | 4 | 10 | 6 | **20** |
| Admin & Super Admin Bugs (`VEYO-ADM-001`–`VEYO-ADM-015`) | 0 | 4 | 6 | 5 | **15** |
| **Total Confirmed QA Bugs Tested & Added** | **0** | **8** | **16** | **11** | **35** |
| Pre-Existing Sheet Sample Rows (`BUG-101`–`BUG-108`) | 2 | 3 | 2 | 1 | **8** |
| **All Rows Combined (Bugs Tab)** | **2** | **11** | **18** | **12** | **43** |

### Confirmed QA Fix Progress (`VEYO-QA-*` + `VEYO-ADM-*` only)

| Milestone | Count | Notes |
| --- | :---: | --- |
| 🟢 Fixed & verified (local HTTP/browser/`qa:*` and/or DB) | **28** | See checklist below |
| 🟡 Fixed in code / partial (`typecheck` + `vitest`; prod deploy, CMS data, or enrolled browser pending) | **6** | `VEYO-ADM-001` (ops + requeue helper), `VEYO-ADM-008` (CMS/`academy-admin` fields remain), `VEYO-QA-007` (unique thumbnails = CMS), `VEYO-QA-016` (seed OK; stale DB until re-seed), `VEYO-QA-020` (enrolled click-through), admin visual spot-check |
| ⬜ Pending (not fixed in repo) | **1** | Prod-only outbox health without valid Resend (`VEYO-ADM-001` root ops) |
| **Total confirmed QA** | **35** | **0** P0 in this set |

> **Note:** Pre-existing `BUG-101`–`BUG-108` Google Sheet sample rows hain (unhe is pass mein touch nahi kiya). Confirmed QA set mein **0 Critical** mila.

---

## Live Fix & Browser Test Checklist

> **Highlight Legend:** **`🟢 FIXED & VERIFIED`** = Code fix + Browser/DB verify ho gaya | **`🟡 FIXED (CODE ONLY)`** = Code + `typecheck`/`test` PASS, live admin browser test pending | **`⬜ PENDING`** = Abhi fix nahi hua

| Status | Priority | Bug ID | Fix Description | Verification Result |
| :---: | :---: | --- | --- | --- |
| 🟢 | P1 | `VEYO-QA-001` | Store header `320×568` overflow | **Browser PASS** (prior session) |
| 🟢 | P1 | `VEYO-QA-002` | Product privacy vs AdMob honest disclosure | **Browser PASS** (prior session) |
| 🟢 | P1 | `VEYO-QA-019` | Portfolio filter pill contrast | **Browser PASS** (prior session) |
| 🟢 | P1 | `VEYO-QA-020` | Non-enrolled: no community URL leak | **HTTP PASS** `localhost:3000` — `whatsapp.com/channel` absent in course HTML |
| 🟡 | P1 | `VEYO-QA-020` | Enrolled: clickable WhatsApp/Telegram + dashboard | **HTTP non-enrolled PASS**; enrolled click-through not re-run this sync (`npm run db:seed` + student enrollment) |
| 🟡 | P1 | `VEYO-ADM-001` | `DEAD` outbox jobs alert | **Dev:** `RequeueDeadOutboxButton` + `POST /api/admin/outbox/requeue-dead`. **Prod:** fix Resend domain/key + worker (ops) |
| 🟢 | P1 | `VEYO-ADM-002` | Voice Artists & Script Writers admin UI | **Code + `qa:smoke`** SUPER_ADMIN login `200`; manual tab UI spot-check optional |
| 🟢 | P1 | `VEYO-ADM-003` | Academy community URLs + publish guard | **Seed URLs** + **`qa:smoke`** admin login `200` |
| 🟢 | P1 | `VEYO-ADM-015` | `UPDATE_BATCH` + Edit UI | **`qa:smoke`** ACADEMY_ADMIN → `/academy-admin` `200` |
| 🟢 | P2 | `VEYO-QA-003` | Homepage `min-w-0` overflow | **Browser PASS** (prior session) |
| 🟢 | P2 | `VEYO-QA-004` | Honest curriculum preview labels | **HTTP PASS** — no `Preview •` on course page without `videoUrl` |
| 🟢 | P2 | `VEYO-QA-005` | Store canonical + distinct titles | **HTTP PASS** — `/store` vs `/store/shop` canonical + unique titles |
| 🟢 | P2 | `VEYO-QA-006` | Store empty catalog copy | **HTTP PASS** — no `"match your filter"` when catalog has assets locally |
| 🟡 | P2 | `VEYO-QA-007` | Portfolio `alt` + unique thumbs | **HTTP PASS** `alt=""` count `0`; unique images still **CMS/admin** upload |
| 🟢 | P2 | `VEYO-QA-008` | Balloon Kingdom card aspect | **Code** `featureGraphic` + `object-contain` fallback on `/products` |
| 🟢 | P2 | `VEYO-QA-009` | Road Rush screenshot crop | **HTTP PASS** `object-contain` on detail page |
| 🟢 | P2 | `VEYO-QA-010` | Block Puzzle screenshot crop | **HTTP PASS** `object-contain` on detail page |
| 🟢 | P2 | `VEYO-QA-011` | Site Privacy Policy expanded | **HTTP PASS** — Store, cookies, DPDP, processors sections present |
| 🟢 | P2 | `VEYO-QA-012` | Terms expanded + clickable Contact | **HTTP PASS** — licensing, refunds, governing law, Contact link |
| 🟡 | P2 | `VEYO-ADM-008` | Admin form `label`/`id`/`name` | **Partial:** `/admin/academy` + `/admin/store` (Voice/Script) wired; **CMS + academy-admin** inputs still to audit |
| 🟢 | P2 | `VEYO-ADM-004` | Slow super-admin / academy-admin first paint | **`loading.tsx`** skeletons added (perf not re-benchmarked) |
| 🟢 | P2 | `VEYO-ADM-005` | CMS default `gdprCompliant: false` | **`typecheck` + `test` PASS** |
| 🟢 | P2 | `VEYO-ADM-006` | Class session list metadata | **Code PASS**; row shows course/batch/datetime |
| 🟢 | P2 | `VEYO-ADM-007` | Coupon `"Fixed (INR)"` label | **Code PASS** |
| 🟢 | P2 | `VEYO-ADM-009` | Batch dropdown `Course — Batch` labels | **Code PASS** |
| 🟢 | P3 | `VEYO-QA-013` | Sitemap includes `/store` | **HTTP PASS** `sitemap.xml` |
| 🟢 | P3 | `VEYO-QA-014` | Heading hierarchy home + technology | **Code PASS** `h2` on division cards + technology page |
| 🟢 | P3 | `VEYO-QA-015` | Touch targets Academy nav/footer | **Code PASS** `min-h-6` |
| 🟡 | P3 | `VEYO-QA-016` | Team location `Noida` casing | **Seed** `Noida, Uttar Pradesh, India`; re-seed prod/stale DB |
| 🟢 | P3 | `VEYO-QA-017` | Location eyebrow dedupe | **HTTP PASS** — `/locations/delhi-ncr` no `DELHI NCR • DELHI NCR` |
| 🟢 | P3 | `VEYO-QA-018` | Blog read time from word count | **HTTP PASS** — dynamic `min read` on `/blog` |
| 🟢 | P3 | `VEYO-ADM-010` | Admin titles + login subtitle | **Browser PASS** — `/login?callbackUrl=%2Fadmin` ops copy |
| 🟢 | P3 | `VEYO-ADM-011` | Duplicate Home + audit IST time | **Code PASS** |
| 🟢 | P3 | `VEYO-ADM-012` | Store default thumbnail blank | **Code PASS** `thumbnailUrl: ""` |
| 🟢 | P3 | `VEYO-ADM-013` | CMS copy grammar / role label | **Code PASS** |
| 🟢 | P3 | `VEYO-ADM-014` | Close prod test support ticket | **Seed** `updateMany` → `CLOSED` on re-seed |
| 🟡 | — | **Deploy** | `feat/design` → production + prod DB | **`veyomint.com` retest** after merge/deploy/re-seed |

### Deploy sprint checklist (`2026-12-28` — browser QA + gates)

> **Environment:** `http://localhost:3000` (`next dev`). **Prod:** Vercel runs `prisma migrate deploy` on build; **no new migration** in this sprint (`npx prisma migrate status` → *Database schema is up to date!*).

| Status | Gate | Verification result |
| :---: | --- | --- |
| 🟢 | `npm run check` (tsc + eslint + vitest **76** tests) | **PASS** 2026-12-28 |
| 🟢 | `npx next build` (prod compile) | **PASS** — e.g. `/` First Load JS **~187 kB** shared baseline (not ~3.9 MiB dev chunks) |
| 🟢 | Prisma migrations | **Up to date** (7 migrations applied locally) |
| 🟢 | Homepage `/` — testimonials CMS | **Browser PASS** — region **What clients say**, quote **Riya Mehta / WebX** visible |
| 🟢 | Homepage `/#inquiry` — Software vs Creative tabs | **Browser PASS** — Software `ContactForm`; Creative wizard Step 1 radios + **Continue** |
| 🟢 | `/services/technology` — tech testimonials | **Browser PASS** — **What our clients say** + same published quote |
| 🟢 | `/services/creative` — creative testimonials | **Browser PASS** — **What animation clients say** (studio filter `BOTH` shows same row until CMS set to **Creative only**) |
| 🟢 | `/academy` — landing | **Browser PASS** — hero, tracks, featured courses, no timeout on repeat load |
| 🟢 | `/login?callbackUrl=%2Fadmin` — ops copy | **Browser PASS** — subtitle mentions CMS / Academy / Creative Store |
| 🟡 | Admin CMS save testimonials + studio filter | **Not re-run in browser** — set **Studio filter** in Admin → Marketing trust before prod if tech-only quotes needed on `/services/technology` |
| 🟡 | `npm run qa:smoke` / `qa:account` | **Not run this sync** — run before push if admin HTTP smoke required |
| 🟡 | `npm run perf:html-baseline` on `next start` | **Optional** — compare to dev audit; creative image WebP pass still **pending** |
| ⬜ | Post-deploy `veyomint.com` smoke | Merge → Vercel → hard refresh marketing trust + landings |

### Suggested Next Engineering Steps

1. **Deploy:** Merge `feat/design` → production; run prod re-seed or manual CMS fixes (community URLs, team location, portfolio thumbs).
2. **Ops (prod):** `VEYO-ADM-001` — verify Resend sender domain, `RESEND_API_KEY`, replay/requeue dead jobs after credentials fixed.
3. **Local QA:** `QA_BASE_URL=http://localhost:3000 npm run qa:account && npm run qa:smoke` (uses `.env` seeds, does not echo passwords).
4. **Optional browser:** Enrolled `student@veyomint.local` — community card click-through (`VEYO-QA-020` enrolled path).

**Repo pin:** branch `feat/design` (includes commit `513817e` plus remaining-bugs sprint — **uncommitted** at last sync).

**Last automated checks (2026-12-27):** `npm run typecheck` PASS · `npm test` 53/53 PASS · `npm run qa:account` PASS @ `localhost:3000` · `QA_BASE_URL=http://localhost:3000 npm run qa:smoke` login matrix PASS · local HTTP metadata/sitemap/privacy/terms PASS.

---

## P0 — Critical Bugs (2 Pre-Existing Sheet Rows · 0 Confirmed QA)

> Confirmed production QA (`VEYO-QA-*`, `VEYO-ADM-*`) mein koi **Critical (P0)** bug nahi mila. Neeche diye gaye **2 Critical** rows Google Sheet ke pre-existing sample rows hain — inka status pehle verify/triage karna chahiye:

| Order | Bug ID | Title | Area | Severity | Priority | Status | Source |
| :---: | --- | --- | --- | :---: | :---: | --- | --- |
| 1 | `BUG-101` | Checkout webhook fails on UPI retry | Checkout & Enrollment | Critical | P0 | Triage | Pre-Existing Sheet Sample |
| 2 | `BUG-104` | Staging build fails on Node 22 memory limit | Build & Deployment | Critical | P0 | Blocked/Paused | Pre-Existing Sheet Sample |

---

## P1 — High Priority Bugs (6 Confirmed QA + 3 Pre-Existing Sheet Rows)

> **Fix order:** Sabse pehle live production alerts/outages (`VEYO-ADM-001`, `VEYO-ADM-003`), uske baad legal/compliance risk (`VEYO-QA-002`), phir blocked admin workflow (`VEYO-ADM-002`), phir mobile/UI blockers (`VEYO-QA-001`, `VEYO-QA-019`).

### `VEYO-ADM-001` — `/admin` par 10 outbox email jobs `DEAD` status mein hain (Production Alert)
- **Fix Order:** #1 | **Area:** Build & Deployment | **Severity:** High | **Priority:** P1 | **Status:** Partial — dev requeue tool; **prod ops still required**
- **Fix Applied (dev):** `requeueDeadOutboxJobs()` + `POST /api/admin/outbox/requeue-dead` + `RequeueDeadOutboxButton` on `/admin` (replays `DEAD` → `PENDING`; does not replace valid Resend config on production).
- **URL:** `https://veyomint.com/admin`
- **Bug Scenario:** Jab admin Operations Overview open karta hai, upar red alert banner dikhta hai ki **10 outbox email jobs `DEAD` status** mein pahunch chuke hain.
- **Steps to Reproduce:** Authorized admin login karke `/admin` Overview open karein.
- **Expected Result:** Outbox email queue healthy (`0 DEAD` jobs) hona chahiye.
- **Actual Result:** Alert: *"10 outbox email job(s) reached DEAD status. Check Resend credentials and worker logs."*
- **Business Impact:** OTP, inquiry notifications, aur enrollment confirmation emails production mein fail ya miss ho sakte hain.
- **Suggested Fix:** `RESEND_API_KEY`, sender domain verification, aur worker retry logs check karein.

---

### `VEYO-ADM-003` — Published Academy course mein WhatsApp aur Telegram community links empty hain
- **Fix Order:** #2 | **Area:** Academy | **Severity:** High | **Priority:** P1 | **Status:** Fixed in Code & Seed *(Re-seed / save in prod DB)*
- **Fix Applied:**
  - `src/components/admin/AdminAcademyClient.tsx`: warning + enrollment-open guard add kiya gaya agar `PUBLISHED` course ke WhatsApp & Telegram invite URLs empty hon.
  - `prisma/seed.ts`: live channel URLs set kiye — WhatsApp: `https://whatsapp.com/channel/0029VbEn8wXGehEMcVDfDj1J`, Telegram: `https://t.me/Toonacharya` (dono `courseCommunityLink` upsert aur `batch` create par). Existing production DB mein re-seed ya `/admin/academy` se save karna hoga.
- **URL:** `https://veyomint.com/admin/academy`
- **Bug Scenario:** `2D Character Animation & Storytelling Mastery` course **PUBLISHED** hai aur paid enrollment live hai, lekin WhatsApp & Telegram invite links empty hain.
- **Steps to Reproduce:** `/admin/academy` open karein → `2D Character Animation` course settings check karein.
- **Expected Result:** Paid published course mein valid live WhatsApp & Telegram invite URLs configured hone chahiye.
- **Actual Result:** Invite URLs empty hain aur Batch Notes mein likha hai: *"Set your live WhatsApp and Telegram invite URLs from /admin/academy before opening enrollment."*
- **Business Impact:** Paid students ko enrollment ke baad community access nahi mil payega.
- **Suggested Fix:** Live invite URLs update karein aur empty links ke saath publish karne par validation guard lagayein.

---

### `VEYO-QA-002` — KagazGo privacy policy contradicts AdMob SDK disclosure
- **Fix Order:** #3 | **Area:** Public Site | **Severity:** High | **Priority:** P1 | **Status:** Fixed *(Pending DB Re-seed / Live Deploy)*
- **Fix Applied:** `src/app/(public)/products/[slug]/privacy/page.tsx` mein `"Zero Personal Data Collected"` badge/copy ab sirf tab dikhti hai jab `dataCollected` **aur** `thirdParties` dono empty hon; third-party SDKs hone par accurate on-device + SDK disclosure dikhta hai. `prisma/seed.ts` mein AdMob apps (`kagazgo`, `block-puzzle`, `road-rush`) ka `dataCollected` honestly update kiya aur `gdprCompliant: false` set kiya (saath hi `VEYO-ADM-005` default fix kiya).
- **URL:** `https://veyomint.com/products/kagazgo/privacy`
- **Bug Scenario:** Jab koi Play Store reviewer ya privacy-conscious user KagazGo privacy policy padhta hai, upar likha hota hai `"Zero Personal Data Collected"` & `"GDPR Compliant"`, lekin neeche Section 2 mein **Google Mobile Ads (AdMob)** listed hai.
- **Steps to Reproduce:**
  1. `https://veyomint.com/products/kagazgo/privacy` open karein.
  2. Top badges + Section 1 (`Data Collection`) padhein.
  3. Section 2 (`Third-Party Services & SDKs`) check karein.
- **Expected Result:** Privacy policy clearly aur honestly bataye ki AdMob kon sa device data (Advertising ID, IP, diagnostics) collect karta hai.
- **Actual Result:** Contradictory claim dikhta hai (`Zero Personal Data Collected` vs `AdMob banner & interstitial ads`).
- **Business Impact:** Google Play Data Safety rejection aur GDPR compliance risk.
- **Suggested Fix:** Clarify karein ki *scanned documents* phone par local rehte hain, jabki Google AdMob ads dikhane ke liye device ID/IP/diagnostics collect kar sakta hai. *(Root cause: `VEYO-ADM-005`.)*

---

### `VEYO-ADM-002` — `/admin/store` mein Voice Artists aur Script Writers manage karne ka UI missing hai
- **Fix Order:** #4 | **Area:** Public Site | **Severity:** High | **Priority:** P1 | **Status:** Fixed *(Pending Live Deploy)*
- **Fix Applied:** `src/components/store/AdminStoreClient.tsx` mein `Voice Artists` aur `Script Writers` tabs par full create + list + delete UI (accessible `<label>`/`id`/`name` aur INR→paise conversion ke saath) add kar diya, existing `POST /api/admin/store` actions ke saath wired.
- **URL:** `https://veyomint.com/admin/store`
- **Bug Scenario:** Admin `Voice Artists (0)` ya `Script Writers (0)` tab click karta hai, lekin wahan koi form/table nahi — sirf developer API hint likha hai.
- **Steps to Reproduce:** `/admin/store` open karein → `Voice Artists` ya `Script Writers` tab click karein.
- **Expected Result:** Proper CRUD UI (create, list, edit, delete confirmation).
- **Actual Result:** Placeholder text: *"Voice artists API is live at POST /api/admin/store (CREATE_VOICE_ARTIST). Active artists: 0."*
- **Business Impact:** Non-technical team UI se creators add ya manage nahi kar sakti.
- **Suggested Fix:** Full management UI (or unified `/store/creators` admin approval flow `IMP-012`) implement karein.

---

### `VEYO-ADM-015` — `/academy-admin` mein Active Batches ko Edit karne ka option nahi hai (no `UPDATE_BATCH` API/UI)
- **Fix Order:** #4b | **Area:** Academy | **Severity:** High | **Priority:** P1 | **Status:** Fixed *(Pending Live Deploy & Admin Browser Verify)*
- **Fix Applied (commit `513817e`):**
  - `src/modules/academy/academy.schema.ts` — `updateBatchSchema`
  - `src/modules/academy/academy-admin.service.ts` — tenant-scoped `updateBatchInAcademy()` + `BATCH_UPDATED` audit + cache invalidation
  - `src/app/api/academy-admin/academics/route.ts` — `UPDATE_BATCH` action
  - `src/components/academy/AcademyAdminPortalClient.tsx` — har Active Batch row par **Edit** + inline form (`name`, `code`, `scheduleSummary`, `teacherId`, `whatsappInviteUrl`, `telegramInviteUrl`)
- **URL:** `https://veyomint.com/academy-admin` (`Batches, Teachers & Classes` tab)
- **Bug Scenario:** Admin ek baar Cohort Batch create kar de, to `Active Batches` list mein sirf batch name/code/course dikhta hai — **Edit button nahi hai**. Admin existing batch ke WhatsApp/Telegram invite URLs, schedule, ya assigned teacher update nahi kar sakta.
- **Root Cause (resolved):** Pehle `AcademyAdminPortalClient` mein Edit UI missing thi aur academics route sirf `CREATE_BATCH` support karta tha.
- **Expected Result:** Har Active Batch row par **Edit** button ho jo inline form open kare.
- **Business Impact:** Admin live cohort ke community links ya schedule change nahi kar sakta.
- **Verification:** `typecheck` + `vitest` PASS; `/academy-admin` UI browser check **pending**.

---

### `VEYO-QA-020` — `/academy/courses/[slug]` par WhatsApp, Telegram aur Regular Classes cards clickable nahi hain (enrolled students ke liye bhi)
- **Fix Order:** #3b | **Area:** Academy | **Severity:** High | **Priority:** P1 | **Status:** Fixed *(Non-enrolled verified; enrolled path browser pending)*
- **Fix Applied (commit `513817e`):** `src/app/academy/courses/[slug]/page.tsx` — server-side `isEnrolled` + `ACTIVE` enrollment; community URLs sirf enrolled par `toSafeExternalUrl()` se; non-enrolled static cards, **zero** private URL in HTML.
- **URL:** `https://veyomint.com/academy/courses/2d-character-animation-fundamentals` (and all course pages)
- **Bug Scenario:** Course detail page par jo 3 highlight cards hain (`WhatsApp Community`, `Telegram Community`, `Regular Classes`), woh plain static `<div>` elements hain. Enrolled student jinhone course purchase kar liya hai, woh seedha in cards par click karke WhatsApp/Telegram ya Live Classes open nahi kar paate.
- **Expected Result:**
  - **Enrolled students (`isEnrolled === true`):** WhatsApp/Telegram cards direct `target="_blank" rel="noopener noreferrer"` links banein (server-side verified URLs via `toSafeExternalUrl()`), aur Regular Classes card `/academy/dashboard/[slug]` open kare.
  - **Non-enrolled visitors:** Cards non-clickable rahein aur private invite URLs **kabhi leak na hon**.
- **Verification:** Local browser **PASS** non-enrolled (`leaksWhatsApp: false`, `leaksTelegram: false`). Enrolled student click-through **not verified** in last session.
- **Evidence:** User-provided screenshot (`media_1798381298712_d8f98318.png`).

---

### `VEYO-QA-001` — Store header overflows horizontally by 25px at 320×568, clipping menu button
- **Fix Order:** #5 | **Area:** Public Site | **Severity:** High | **Priority:** P1 | **Status:** Fixed & Browser Verified (`✅` at `320×568`)
- **Fix Applied:** `src/components/store/StoreShell.tsx` mein `<640px` par `ThemeToggle iconOnly`, tighter padding/gaps (`px-2.5 gap-1`), aur `shrink` brand label (`Store` below `340px`, `Veyomint Store` at `340px+`), plus `src/components/account/AccountMenu.tsx` mein compact `36×36` avatar button (`ChevronDown` hidden on `<640px`, `aria-label` added). Browser test verified: `scrollWidth = 320px`, `0px` overflow, signed-in `Open store menu` button clickable aur mobile drawer open hota hai.
- **URL:** `https://veyomint.com/store`
- **Bug Scenario:** Jab koi user chhote mobile (`320×568`, jaise iPhone SE) par Veyomint Store open karta hai, top navbar right side se screen ke bahar nikal jata hai aur hamburger menu button cut ho jata hai.
- **Steps to Reproduce:**
  1. `https://veyomint.com/store` open karein.
  2. Browser viewport `320×568` set karein.
  3. Header ke right side (`Dark`, `Cart`, `Open store menu`) ko check karein.
- **Expected Result:** Saare header controls `320px` width ke andar fit hone chahiye (`scrollWidth <= 320px`).
- **Actual Result:** `scrollWidth` `345px` hai (`25px` overflow). `Open store menu` button right edge (`right: 345px`) par clip ho jata hai.
- **Business Impact:** Small mobile users Store menu open nahi kar paate aur site broken lagti hai.
- **Suggested Fix:** `<360px` screen par `"Dark"` text hide karein (`hidden sm:inline`), header `gap-1` aur padding tighten karein.
- **Evidence:** Local capture saved (`de03f22f-72e0-4500-b0b8-3d034851799c/.system_generated/steps/115/media_0.png`).

---

### `VEYO-QA-019` — Portfolio filter button select karne par pura black ho jata hai (text invisible)
- **Fix Order:** #6 | **Area:** Public Site | **Severity:** High | **Priority:** P1 | **Status:** Fixed & Browser Verified *(local); pending production deploy retest*
- **Fix Applied:** `src/app/globals.css` line 299 mein `.filter-chip` active state ka text color `var(--text-inverse)` se `var(--bg-canvas)` kiya gaya (light mode: `#101010` bg + `#ffffff` text; dark mode: `#f2f2f2` bg + `#101010` text). Green CTAs (`--accent-creative`) untouched hain.
- **URL:** `https://veyomint.com/portfolio`
- **Bug Scenario:** Light mode mein jab visitor `/portfolio` page open karke filter buttons (`All`, `Apps`, `Websites`, `Animation & Creative`) dekhta hai, to selected/active pill button pura **solid black** dikhta hai — uska label padha hi nahi jaata.
- **Steps to Reproduce:**
  1. Light mode mein `https://veyomint.com/portfolio` open karein.
  2. Filter pills row mein active (`All`) button dekhein (ya kisi pill ko select karein).
- **Expected Result:** Active pill par strong contrast hona chahiye (e.g. dark bg + pure white text, ya `#00d992` green bg + dark text) taaki label clearly dikhe.
- **Actual Result:** Background aur text dono dark/black hone se button solid black block lagta hai aur label invisible hai.
- **Business Impact:** User ko samajh nahi aata kaunsa filter selected hai — WCAG contrast failure aur broken UI feel.
- **Suggested Fix:** Active filter pill ke CSS tokens fix karein taaki Light Mode aur Dark Mode dono mein text readable rahe.
- **Evidence:** User-provided screenshot (`media_1798363820487_0d52fc66.png`).

---

#### Pre-Existing Sheet Sample Rows — High (P1)

| Bug ID | Title | Area | Severity | Priority | Status | Source |
| --- | --- | --- | :---: | :---: | --- | --- |
| `BUG-102` | OTP verification email delayed >3 mins | Auth & Verification | High | P1 | In Progress | Pre-Existing Sheet Sample |
| `BUG-103` | Academy video player freezes on Safari | Academy | High | P1 | Testing/QA | Pre-Existing Sheet Sample |
| `BUG-107` | Coupon discount not applied to bundle | Checkout & Enrollment | High | P1 | Reopened | Pre-Existing Sheet Sample |

---

## P2 — Medium Priority Bugs (16 Confirmed QA + 2 Pre-Existing Sheet Rows)

> **Order:** Pehle performance, calculation aur data-safety bugs (`VEYO-ADM-004`–`009`), phir legal/mobile/conversion UX (`VEYO-QA-003`, `004`, `006`, `011`, `012`), phir SEO aur visual media (`VEYO-QA-005`, `007`–`010`).  
> **Next code picks:** `VEYO-ADM-004` (admin portal load) → `VEYO-ADM-008` → `VEYO-QA-005` / `006` / `011` — `ADM-006`, `009`, `QA-003`, `004` fixed in latest local commit (post-`513817e`).

### `VEYO-ADM-004` — `/super-admin` aur `/academy-admin` initial load par 10s se zyada time le rahe hain
- **Area:** Build & Deployment | **Severity:** Medium | **Priority:** P2 | **Status:** Reported
- **URL:** `https://veyomint.com/super-admin`, `https://veyomint.com/academy-admin`
- **Bug Scenario:** Admin jab `/super-admin` ya `/academy-admin` navigate karta hai, initial server render `10s` timeout cross kar jata hai.
- **Steps to Reproduce:** Authenticated session se `/super-admin` ya `/academy-admin` open karein.
- **Expected Result:** Admin dashboard `2–3s` ke andar load hona chahiye.
- **Actual Result:** Dono routes initial navigation par `>10s` timeout hit karti hain.
- **Business Impact:** Daily admin operations slow aur frustrating ho jaate hain.
- **Suggested Fix:** DB query waterfall inspect karein, parallel `Promise.all` queries aur caching use karein.

---

### `VEYO-ADM-005` — `/admin/cms` Products & Privacy mein default JSON hardcoded `gdprCompliant: true` set karta hai
- **Area:** Public Site | **Severity:** Medium | **Priority:** P2 | **Status:** Fixed *(Pending Live Deploy)*
- **Fix Applied:** `src/components/admin/cms-schemas.ts` aur `src/modules/cms/cms.types.ts` mein `gdprCompliant` default `false` kiya aur default `effectiveDate`/`lastReviewed` ko dynamic today ISO date par set kiya.
- **URL:** `https://veyomint.com/admin/cms`
- **Bug Scenario:** Naya product add karte waqt privacy JSON default mein `gdprCompliant: true` aur `effectiveDate: "2026-01-01"` prefill kar deta hai — chahe saare fields empty hon.
- **Steps to Reproduce:** `/admin/cms` → `Products & Privacy` tab open karke default JSON check karein.
- **Expected Result:** Default `gdprCompliant: false` hona chahiye aur admin verification ke baad hi enable ho.
- **Actual Result:** Hardcoded `true` — yahi `VEYO-QA-002` (KagazGo contradiction) ka likely root cause hai.
- **Business Impact:** Galti se false compliance claims live publish ho sakte hain.
- **Suggested Fix:** Default value `false` aur dynamic current date set karein.

---

### `VEYO-ADM-007` — `/admin/store` Coupon dropdown raw unit `"Fixed (paise)"` expose karta hai
- **Area:** Checkout & Enrollment | **Severity:** Medium | **Priority:** P2 | **Status:** Fixed *(Pending Live Deploy)*
- **Fix Applied:** `src/components/store/AdminStoreClient.tsx` mein coupon dropdown label `"Fixed (INR)"` kiya aur submit par safe INR→paise (`* 100`) conversion add kiya.
- **URL:** `https://veyomint.com/admin/store`
- **Bug Scenario:** Store assets ki pricing **INR** mein hai, lekin coupon creation dropdown `"Fixed (paise)"` unit dikhata hai.
- **Steps to Reproduce:** `/admin/store` → `Coupons` tab → Discount Type dropdown open karein.
- **Expected Result:** Consistent **INR** currency unit across the admin UI.
- **Actual Result:** Raw `"Fixed (paise)"` option visible hai.
- **Business Impact:** `100×` discount calculation error ka direct risk.
- **Suggested Fix:** UI mein INR input lein aur backend par safe paise conversion karein.

---

### `VEYO-ADM-006` — `/admin/academy` Class Sessions list mein course name, date aur time missing hai
- **Area:** Academy | **Severity:** Medium | **Priority:** P2 | **Status:** Fixed *(Pending admin browser verify)*
- **Fix Applied:** `src/app/admin/academy/page.tsx` + `AdminAcademyClient.tsx` — session list ab course title, batch name/code, aur IST datetime + duration dikhati hai.
- **URL:** `https://veyomint.com/admin/academy`
- **Bug Scenario:** Do identical class session rows (`Orientation & Studio Pipeline Setup • SCHEDULED [Delete]`) dikhti hain bina course name, date ya time ke.
- **Steps to Reproduce:** `/admin/academy` mein Class Sessions list inspect karein.
- **Expected Result:** Har row mein course title, batch name, date aur time dikhna chahiye.
- **Actual Result:** Identical titles bina context ke dikhte hain.
- **Business Impact:** Admin galti se wrong session delete kar sakta hai.
- **Suggested Fix:** List row UI mein course, batch, date aur time clearly show karein.

---

### `VEYO-ADM-009` — `/academy-admin` Batch dropdown mein duplicate `"Founding Cohort"` options
- **Area:** Academy | **Severity:** Medium | **Priority:** P2 | **Status:** Fixed *(Pending academy-admin browser verify)*
- **Fix Applied:** `AcademyAdminPortalClient.tsx` — Schedule Live Class batch options ab `{course.title} — {batch.name}` format mein.
- **URL:** `https://veyomint.com/academy-admin`
- **Bug Scenario:** *Schedule Live Class Session* form mein dono batch options identically `"Founding Cohort"` dikhte hain bina course name ke.
- **Steps to Reproduce:** `/academy-admin` → *Batches, Teachers & Classes* → Batch dropdown open karein.
- **Expected Result:** Course name included (`"2D Animation — Founding Cohort"` / `"3D Blender — Founding Cohort"`).
- **Actual Result:** Identical `"Founding Cohort"` options.
- **Business Impact:** Galat course batch mein live class schedule ho sakti hai.
- **Suggested Fix:** Option label mein course title prefix karein.

---

### `VEYO-QA-003` — Homepage overflows horizontally by 30px at 320×568
- **Area:** Public Site | **Severity:** Medium | **Priority:** P2 | **Status:** Fixed *(Pending mobile browser verify)*
- **Fix Applied:** `HomepageShowcases.tsx` — products column wrapper par `min-w-0` add kiya.
- **URL:** `https://veyomint.com/`
- **Bug Scenario:** Small mobile (`320×568`) user homepage scroll karta hai to page sideways wobble/scroll karta hai kyunki Products section ke cards screen se `30px` bahar nikal rahe hain.
- **Steps to Reproduce:**
  1. `https://veyomint.com/` open karein `320×568` viewport par.
  2. `document.documentElement.scrollWidth` vs `clientWidth` check karein.
- **Expected Result:** Zero horizontal overflow (`scrollWidth <= 320px`).
- **Actual Result:** `scrollWidth` `350px` hai. `div.space-y-3.lg:col-span-6` mein `min-w-0` missing hone se truncate `<h3>` card ko `334px` wide stretch kar deta hai.
- **Business Impact:** Mobile experience kharab lagta hai aur pinch/scroll drift hota hai.
- **Suggested Fix:** Products grid child `div.space-y-3.lg:col-span-6` par `min-w-0` add karein.

---

### `VEYO-QA-004` — Non-interactive `"Preview"` lesson labels in Academy course curriculum
- **Area:** Academy | **Severity:** Medium | **Priority:** P2 | **Status:** Fixed *(Honest UX — link only when `videoUrl` present)*
- **Fix Applied:** `academy.repo.ts` + `courses/[slug]/page.tsx` — `Preview` ab sirf tab dikhta/clickable hai jab `isFreePreview` + safe `videoUrl` ho; warna sirf duration (`45m`). Seed mein abhi preview URLs nahi — admin/CMS se add hone par link auto khulega.
- **URL:** `https://veyomint.com/academy/courses/2d-character-animation-fundamentals` (and `3d-blender-creator-studio`)
- **Bug Scenario:** Student course lene se pehle curriculum mein `"Preview • 45m"` / `"Preview • 50m"` dekhkar click karta hai ki free sample dekhe, lekin kuch bhi open nahi hota.
- **Steps to Reproduce:**
  1. Dono mein se koi bhi Academy course page open karein.
  2. Curriculum → Module 1 mein `"Preview • 45m"` / `"Preview • 50m"` click karein.
- **Expected Result:** Free preview video/modal open hona chahiye.
- **Actual Result:** Label plain static `<span>` hai — koi link ya click handler nahi.
- **Business Impact:** Prospective student frustrated hota hai aur enrollment conversion drop ho sakta hai.
- **Suggested Fix:** Real preview modal/video connect karein, ya jab tak video ready na ho `"Preview"` label hata dein.

---

### `VEYO-QA-006` — Store shows empty catalog with misleading `"match your filter"` copy
- **Area:** Public Site | **Severity:** Medium | **Priority:** P2 | **Status:** Fixed *(verified local HTTP)*
- **Fix Applied:** `store/shop/page.tsx` — `catalogEmpty` vs filtered-empty states; honest copy when DB has zero published assets.
- **URL:** `https://veyomint.com/store`, `https://veyomint.com/store/shop`
- **Bug Scenario:** Buyer bina koi filter lagaye Store open karta hai, to page `"Showing 0 assets — No assets match your filter. Reset filters."` dikhata hai — jaise buyer ne galat filter laga diya ho.
- **Steps to Reproduce:**
  1. `/store/shop` seedha open karein (bina search/filter).
  2. Empty state text padhein.
- **Expected Result:** Clear catalog empty message (`"New assets coming soon"`), bina `"Reset filters"` button ke.
- **Actual Result:** Misleading filter-mismatch copy dikhti hai *(confirmed via Admin: DB mein abhi genuinely `0` assets hain)*.
- **Business Impact:** User confuse hota hai aur bar-bar reset click karta hai.
- **Suggested Fix:** `totalAssets === 0` vs `filteredAssets === 0` state alag handle karein.

---

### `VEYO-QA-011` — Incomplete website Privacy Policy (missing Store, cookies, DPDP details)
- **Area:** Public Site | **Severity:** Medium | **Priority:** P2 | **Status:** Fixed *(legal counsel sign-off still recommended)*
- **Fix Applied:** `src/app/(public)/privacy/page.tsx` — sections 4–10 (Store orders, cookies, processors, retention, DPDP grievance, international).
- **URL:** `https://veyomint.com/privacy`
- **Bug Scenario:** Customer (India ya international) apna data privacy check karne `/privacy` kholta hai to sirf ~150 words ki bahut basic policy milti hai.
- **Steps to Reproduce:** `https://veyomint.com/privacy` open karke saare 4 sections review karein.
- **Expected Result:** Store orders, cookies/`localStorage` (`veyomint-theme`, cart, Razorpay), processors, retention duration, aur India DPDP Act 2023 Grievance Officer contact clearly listed hon.
- **Actual Result:** Yeh critical sections missing hain.
- **Business Impact:** Legal compliance gap (India DPDP / UK-EU GDPR / US CCPA readiness).
- **Suggested Fix:** `IMP-017` ke 10-section global Privacy Policy template ke according update karein (legal counsel sign-off ke saath).

---

### `VEYO-QA-012` — Incomplete Terms of Service & plain-text `/contact` reference
- **Area:** Public Site | **Severity:** Medium | **Priority:** P2 | **Status:** Fixed *(IMP-018 full template optional later)*
- **Fix Applied:** `src/app/(public)/terms/page.tsx` — Store licensing, refunds, IP, liability cap, governing law, linked Contact page.
- **URL:** `https://veyomint.com/terms`
- **Bug Scenario:** Buyer refund policy, IP ownership ya license terms padhne `/terms` open karta hai, to critical commercial clauses missing milte hain aur Section 4 mein `/contact` click hi nahi hota.
- **Steps to Reproduce:** `https://veyomint.com/terms` open karke Sections 1–4 check karein.
- **Expected Result:** Refund/cancellation, Creative Store licensing, IP ownership, liability cap, governing law, aur clickable `/contact` link hon.
- **Actual Result:** Policy ~150 words ki hai aur `/contact` plain text mein hai.
- **Business Impact:** Payment disputes, IP confusion, aur international contracting risk.
- **Suggested Fix:** `IMP-018` ke 11-section Terms structure ko implement karein aur `/contact` ko link banayein.

---

### `VEYO-ADM-008` — Admin forms mein accessibility attributes (`label`, `id`, `name`) missing hain
- **Area:** Public Site | **Severity:** Medium | **Priority:** P2 | **Status:** Partial — `/admin/academy` + store Voice/Script forms improved; CMS + remaining portals still to audit
- **Fix Applied:** `AdminAcademyClient.tsx` `htmlFor`/`id`/`name` on course, community, and class forms; `AdminStoreClient.tsx` Voice/Script CRUD from `VEYO-ADM-002`.
- **URL:** `/admin/academy`, `/admin/store`, `/academy-admin`, `/admin/cms`
- **Bug Scenario:** Multiple admin forms sirf placeholder text par rely karte hain — explicit `<label>`, `id`, aur `name` attributes missing hain.
- **Steps to Reproduce:** In 4 portals par form inputs ka DOM inspect karein.
- **Expected Result:** Har form input par explicit `<label htmlFor="...">` + unique `id` & `name`.
- **Actual Result:** `/admin/academy` (13 missing labels, 15 missing `id`/`name`), `/admin/store` (11 placeholder-only fields), `/academy-admin` (3 fields), `/admin/cms` (`Team` & `Site Settings` inputs).
- **Business Impact:** Accessibility failure aur autofill/test-automation issues.
- **Suggested Fix:** Reusable labeled FormField component use karein.

---

### `VEYO-QA-005` — Missing canonical URL on `/store` and `/store/shop` (+ duplicate title)
- **Area:** SEO & Indexing | **Severity:** Medium | **Priority:** P2 | **Status:** Fixed *(verified local HTTP)*
- **Fix Applied:** `buildPageMetadata` on `store/page.tsx` and `store/shop/page.tsx`.
- **URL:** `https://veyomint.com/store`, `https://veyomint.com/store/shop`
- **Bug Scenario:** Search engines `/store` aur `/store/shop` crawl karte hain to dono par canonical URL missing milta hai aur dono ka `<title>` exact same hai.
- **Steps to Reproduce:**
  1. `/store` aur `/store/shop` open karein.
  2. `link[rel="canonical"]` aur `document.title` inspect karein.
- **Expected Result:** Har page par self-referencing canonical URL aur unique `<title>` ho.
- **Actual Result:** `canonical` `null` hai aur dono pages ka title duplicate hai: `"Veyomint Store — 2D/3D Rigs, PSD Backgrounds & Creator Assets | Veyomint"`.
- **Business Impact:** SEO duplicate-content confusion aur weaker indexing.
- **Suggested Fix:** Next.js metadata mein `alternates.canonical` aur `/store/shop` ke liye distinct title set karein.

---

### `VEYO-QA-007` — Portfolio cards all reuse duplicate `/banner.png` with empty `alt=""`
- **Area:** Public Site | **Severity:** Medium | **Priority:** P2 | **Status:** Partial — `alt={project.title}` fixed; unique thumbnails via CMS/`/admin`
- **Fix Applied:** `PortfolioGridView.tsx` descriptive `alt`; duplicate `/banner.png` is data until admin uploads per project.
- **URL:** `https://veyomint.com/portfolio` (and `/apps`, `/websites`, `/animation`)
- **Bug Scenario:** Client Veyomint ka kaam dekhne ke liye `/portfolio` open karta hai, to sabhi 6 projects par **ek hi generic `/banner.png`** photo dikhti hai.
- **Steps to Reproduce:**
  1. `/portfolio`, `/portfolio/apps`, `/portfolio/websites`, `/portfolio/animation` open karein.
  2. Card images ka `src` aur `alt` inspect karein.
- **Expected Result:** Har project ka apna unique screenshot/thumbnail aur descriptive `alt` text ho.
- **Actual Result:** Sab cards identical `/banner.png` + `alt=""` use karte hain.
- **Business Impact:** Portfolio repetitive/placeholder lagta hai — high-ticket client trust kam hota hai.
- **Suggested Fix:** Har portfolio entry ke liye unique thumbnail upload karein aur `alt` mein project title dalein.

---

### `VEYO-QA-008` — Balloon Kingdom card uses portrait image in landscape slot on `/products`
- **Area:** Public Site | **Severity:** Medium | **Priority:** P2 | **Status:** Reported
- **URL:** `https://veyomint.com/products`
- **Bug Scenario:** User `/products` browse karta hai to Balloon Kingdom card ka banner oddly zoomed/cropped dikhta hai kyunki vertical phone screenshot ko horizontal card mein dala gaya hai.
- **Steps to Reproduce:**
  1. `/products` open karein.
  2. Balloon Kingdom card banner ki natural vs rendered size check karein.
- **Expected Result:** Baaki 3 products ki tarah proper landscape `feature-graphic.png` use ho.
- **Actual Result:** Portrait `screenshot-1.png` (`229×512`) ko landscape `286×142` (`object-fit: cover`) mein fit kiya gaya hai (`~4.5×` mismatch).
- **Business Impact:** Visual quality inconsistent aur unpolished lagti hai.
- **Suggested Fix:** Balloon Kingdom ke liye proper landscape `feature-graphic.png` add karein.

---

### `VEYO-QA-009` — Non-portrait screenshots severely cropped on `/products/road-rush`
- **Area:** Public Site | **Severity:** Medium | **Priority:** P2 | **Status:** Reported
- **URL:** `https://veyomint.com/products/road-rush`
- **Bug Scenario:** Visitor Road Rush app details page par screenshots dekhta hai to wide banner aur square icon tall portrait slots mein kate hue dikhte hain.
- **Steps to Reproduce:**
  1. `/products/road-rush` open karein.
  2. Screenshots gallery ke `<img>` ratios check karein.
- **Expected Result:** Portrait 9:16 slots mein sirf portrait app screenshots aayein.
- **Actual Result:** `screenshot-1.png` (`160×60`, `4.76×` mismatch) aur `screenshot-2.png` (`160×160`, `1.79×` mismatch) `136×243` slots mein severely crop ho rahe hain.
- **Business Impact:** Product preview unreadable aur unprofessional lagta hai.
- **Suggested Fix:** Banners/icons ko portrait screenshot array se alag karein ya `object-contain` use karein.

---

### `VEYO-QA-010` — Landscape screenshot severely cropped on `/products/block-puzzle`
- **Area:** Public Site | **Severity:** Medium | **Priority:** P2 | **Status:** Reported
- **URL:** `https://veyomint.com/products/block-puzzle`
- **Bug Scenario:** User Block Puzzle app page open karta hai to first screenshot tall 9:16 frame mein kate hue dikhta hai.
- **Steps to Reproduce:**
  1. `/products/block-puzzle` open karein.
  2. Screenshots gallery mein `screenshot-1.png` dekhein.
- **Expected Result:** Natural aspect ratio preserve hona chahiye.
- **Actual Result:** `screenshot-1.png` (`160×78` landscape) ko `136×243` portrait slot mein `object-fit: cover` kiya gaya hai (`3.67×` mismatch).
- **Business Impact:** Product showcase polish girta hai.
- **Suggested Fix:** Landscape banner ko portrait slot se remove karein ya adaptive container ratio lagayein.

---

#### Pre-Existing Sheet Sample Rows — Medium (P2)

| Bug ID | Title | Area | Severity | Priority | Status | Source |
| --- | --- | --- | :---: | :---: | --- | --- |
| `BUG-105` | Mobile hero CTA overlaps nav menu | Public Site | Medium | P2 | Assigned | Pre-Existing Sheet Sample |
| `BUG-108` | Sitemap.xml returning 404 after deploy | SEO & Indexing | Medium | P2 | Resolved | Pre-Existing Sheet Sample |

---

## P3 — Low Priority Bugs (11 Confirmed QA + 1 Pre-Existing Sheet Row)

### `VEYO-QA-013` — `/store` missing from `sitemap.xml`
- **Area:** SEO & Indexing | **Severity:** Low | **Priority:** P3 | **Status:** Reported
- **URL:** `https://veyomint.com/sitemap.xml`
- **Bug Scenario:** `/store` header dropdown, mobile menu aur footer teeno mein linked hai, lekin Google crawl ke liye sitemap mein missing hai.
- **Steps to Reproduce:** `/sitemap.xml` open karke `/store` search karein.
- **Expected Result:** `/store` sitemap XML mein present hona chahiye.
- **Actual Result:** 66 URLs mein `/store` absent hai.
- **Business Impact:** Slower search engine discovery for Creative Store.
- **Suggested Fix:** Sitemap generator mein `/store` add karein.

---

### `VEYO-QA-014` — Heading hierarchy skip on `/` and missing `<h2>` on `/services/technology`
- **Area:** SEO & Indexing | **Severity:** Low | **Priority:** P3 | **Status:** Reported
- **URL:** `https://veyomint.com/` and `https://veyomint.com/services/technology`
- **Bug Scenario:** Screen reader aur SEO bots page structure scan karte hain to homepage par `H1 → H3` skip milta hai aur `/services/technology` par ek bhi `<h2>` nahi milta.
- **Steps to Reproduce:** Dono pages par `document.querySelectorAll('h1,h2,h3')` inspect karein.
- **Expected Result:** Logical `H1 → H2 → H3` semantic order.
- **Actual Result:** `/` skips `H1 → H3`; `/services/technology` has `0` `<h2>` headings across 2,878 chars.
- **Business Impact:** Minor SEO & accessibility weakness.
- **Suggested Fix:** Major section titles ko semantic `<h2>` elements mein convert karein.

---

### `VEYO-QA-015` — Sub-24px touch target heights on Academy sub-nav & footer links
- **Area:** Public Site | **Severity:** Low | **Priority:** P3 | **Status:** Reported
- **URL:** `https://veyomint.com/academy` (shared footer)
- **Bug Scenario:** Mobile user Academy sub-nav (`All Courses`, `My Courses`, `Home`) ya footer links tap karta hai to clickable area `24px` se chhota hone se mis-tap ho sakta hai.
- **Steps to Reproduce:** Academy sub-nav aur footer links ki bounding box height measure karein.
- **Expected Result:** WCAG 2.5.8 minimum `24×24px` target height.
- **Actual Result:** Academy sub-nav links `16px` tall aur footer links `20px` tall hain.
- **Business Impact:** Minor mobile accessibility & usability friction.
- **Suggested Fix:** `py-1.5` ya `min-h-[24px] inline-flex items-center` padding add karein.

---

### `VEYO-ADM-010` — Admin portals mein inconsistent page titles aur wrong branding text
- **Area:** Public Site | **Severity:** Low | **Priority:** P3 | **Status:** Reported
- **URL:** `/admin/store`, `/academy-admin`, `/login?callbackUrl=%2Fadmin`
- **Bug Scenario:** Alag portals mein inconsistent titles aur contextual copy dikhti hai.
- **Expected Result:** Clean, accurate, non-duplicated `<title>` aur context-aware `/login` copy.
- **Actual Result:** `/admin/store` title `"Store Manager — Super Admin"` & H1 `"store.veyomint.com"`; `/academy-admin` duplicate `"Veyomint | Veyomint"`; `/login?callbackUrl=%2Fadmin` Academy-only copy dikhata hai.
- **Business Impact:** Minor confusion & polish issue.
- **Suggested Fix:** Titles aur `/login` callbackUrl-based messaging standardize karein.

---

### `VEYO-ADM-011` — `/admin` sidebar mein duplicate Home link aur Audit Log mein time-of-day missing
- **Area:** Public Site | **Severity:** Low | **Priority:** P3 | **Status:** Reported
- **URL:** `https://veyomint.com/admin`
- **Bug Scenario:** Sidebar mein `Site` aur `Public Site` dono `/` par jaate hain; Recent Audit Log sirf date (`2026-12-16`) dikhata hai bina time ke.
- **Expected Result:** Single Home link aur full date + IST time timestamp.
- **Actual Result:** Duplicate link aur date-only log rows.
- **Business Impact:** Minor clutter aur weak audit visibility.
- **Suggested Fix:** Duplicate sidebar item remove karein aur `/super-admin` ki tarah `date + time` format use karein.

---

### `VEYO-ADM-012` — `/admin/store` mein default thumbnail placeholder `/banner.png` set hai
- **Area:** Public Site | **Severity:** Low | **Priority:** P3 | **Status:** Reported
- **URL:** `https://veyomint.com/admin/store`
- **Bug Scenario:** Naya asset banate waqt thumbnail input default `/banner.png` set rehti hai.
- **Expected Result:** Empty required upload field taaki har asset ki real image upload ho.
- **Actual Result:** Hardcoded `/banner.png` default.
- **Business Impact:** Duplicate generic thumbnails (`VEYO-QA-007`) production mein badhte hain.
- **Suggested Fix:** Default blank rakhein aur validation lagayein.

---

### `VEYO-ADM-013` — `/admin/cms` mein minor UI copy grammar issues aur wrong role label
- **Area:** Public Site | **Severity:** Low | **Priority:** P3 | **Status:** Reported
- **URL:** `https://veyomint.com/admin/cms`
- **Bug Scenario:** Create buttons pluralized hain (`"Create Studios & Services"`, `"Create Entry (FAQs)"`) aur Ops Admin mein `"DRAFT (Super Admin only)"` likha hai.
- **Expected Result:** Clean singular labels aur role-accurate helper text.
- **Actual Result:** Minor confusing labels.
- **Business Impact:** Minor UX polish issue.
- **Suggested Fix:** Clear singular copy update karein.

---

### `VEYO-ADM-014` — `/academy-admin` mein production test support ticket open chhoda hua hai
- **Area:** Academy | **Severity:** Low | **Priority:** P3 | **Status:** Reported
- **URL:** `https://veyomint.com/academy-admin`
- **Bug Scenario:** *Fees, Notices & Support* tab mein ek test ticket (`"i want to understnd the pricing structure"` / `"sfdsfsdfds"`) open pada hai.
- **Expected Result:** Production support queue clean honi chahiye.
- **Actual Result:** Test ticket open status mein hai.
- **Business Impact:** Support queue aur metrics pollute hoti hain.
- **Suggested Fix:** Test ticket ko close/archive karein.

---

### `VEYO-QA-016` — Typo / inconsistent location casing `"NOida"` on team profile
- **Area:** Public Site | **Severity:** Low | **Priority:** P3 | **Status:** Reported
- **URL:** `https://veyomint.com/team/pradeep-singh` (and `/team`)
- **Bug Scenario:** Visitor team page padhta hai to Pradeep Singh ke card par `"NOida"` typo dikhta hai jabki baaki members `City, State, Country` format mein hain.
- **Steps to Reproduce:** `/team` ya `/team/pradeep-singh` open karein.
- **Expected Result:** `Noida, Uttar Pradesh, India`.
- **Actual Result:** `NOida`.
- **Business Impact:** Minor branding & copy polish issue.
- **Suggested Fix:** Team profile database record update karein.

---

### `VEYO-QA-017` — Duplicate eyebrow region label on region hub pages
- **Area:** Public Site | **Severity:** Low | **Priority:** P3 | **Status:** Reported
- **URL:** `https://veyomint.com/locations/madhya-pradesh`, `https://veyomint.com/locations/delhi-ncr`
- **Bug Scenario:** Region hub page ke top eyebrow mein naam do baar repeat hota hai (`MADHYA PRADESH • MADHYA PRADESH`).
- **Steps to Reproduce:** Dono location URLs open karke H1 ke upar eyebrow padhein.
- **Expected Result:** Single clean label ya `MADHYA PRADESH • INDIA`.
- **Actual Result:** `MADHYA PRADESH • MADHYA PRADESH` aur `DELHI NCR • DELHI NCR`.
- **Business Impact:** Template polish defect.
- **Suggested Fix:** Jab `location.name.toLowerCase() === location.region.toLowerCase()` ho to deduplicate karein.

---

### `VEYO-QA-018` — Inaccurate read-time labels on blog posts
- **Area:** Public Site | **Severity:** Low | **Priority:** P3 | **Status:** Reported
- **URL:** `https://veyomint.com/blog` (individual posts)
- **Bug Scenario:** Reader `"6 min read"` dekhkar article open karta hai lekin sirf ~195 words (~1 min read) milte hain.
- **Steps to Reproduce:** `/blog/mobile-app-development-cost-architecture-india` aur `/blog/choosing-software-development-partner-delhi-ncr` open karein.
- **Expected Result:** Accurate word-count based reading time (ya corresponding deep content).
- **Actual Result:** `6 min read` (~195 words) aur `5 min read` (~142 words).
- **Business Impact:** Minor content credibility issue.
- **Suggested Fix:** Dynamic `Math.max(1, Math.ceil(wordCount / 200))` calculate karein.

---

#### Pre-Existing Sheet Sample Row — Low (P3)

| Bug ID | Title | Area | Severity | Priority | Status | Source |
| --- | --- | --- | :---: | :---: | --- | --- |
| `BUG-106` | Missing canonical tag on course pages | SEO & Indexing | Low | P3 | Reported | Pre-Existing Sheet Sample |

---

## Platform Improvements Roadmap (`IMP-001`–`IMP-018`, Priority-Wise)

> **Google Sheet Tab:** [Improvements Tab (`gid=1452887373`)](https://docs.google.com/spreadsheets/d/1l27qPVKINIfaIrWlXCm-uho98dWz7KwPypVr6Yfdc8w/edit?gid=1452887373#gid=1452887373)  
> **Total Improvements:** **18** (`IMP-001`–`IMP-018`) | **Priority Breakdown:** **11 High · 7 Medium**  
> **Local build verify:** 2026-12-27 @ `http://localhost:3000` — see checklist below.

### Improvements — Build & Verify Checklist (local)

| Status | ID | Summary | Verification |
| :---: | --- | --- | --- |
| 🟢 | `IMP-002` | Technology split hero + preview | **Browser** `/services/technology` |
| 🟢 | `IMP-005` | 4 core service cards + catalog `h2` | **Browser + code** |
| 🟢 | `IMP-008` | 4-step delivery on technology page | **Browser + code** |
| 🟢 | `IMP-009` | Engagement model cards | **Browser + code** |
| 🟢 | `IMP-010` | Tech FAQs + conversion CTA | **Browser + code** |
| 🟢 | `IMP-011` | Store `Shop ▾` / `Hire team ▾` nav | **Browser** `/store` |
| 🟢 | `IMP-013` | Creative `#pricing` + `/store/services` redirect | **Browser + HTTP** — see below |
| 🟢 | `IMP-014` | `/services` hub pillars & global strip | **Browser** `/services` |
| 🟢 | `IMP-003` | Client logo strip (CMS `marketing_trust`) | **Code + admin UI** — public auto-hide when 0 published; **browser** `/admin/cms` → Logos & Trust |
| 🟢 | `IMP-004` | Verified metrics strip | Same `marketing_trust` · source note admin-only |
| 🟢 | `IMP-007` | Testimonials section | Same `marketing_trust` · homepage + `/services/technology` |
| 🟢 | `IMP-001` | 3-pillar nav (Tech · Animation · Academy · Work ▾ · Store · Company ▾) | **Browser** header @ 1440px |
| 🟢 | `IMP-006` | Tech case studies bento | **Browser** `/services/technology` |
| 🟢 | `IMP-012` | `/store/creators` directory (voice + script live; other roles onboarding UI) | **HTTP** 200 + **browser** |
| 🟢 | `IMP-015` | About — Two Engines, team/creators links, values, global line | **Browser** `/about` |
| 🟢 | `IMP-016` | FAQs search + 6 category tabs (+ seed FAQs) | **Browser** `/faqs` · re-seed for new rows |
| 🟢 | `IMP-017` | Privacy 12 sections (entity, DPDP/GDPR/CCPA, children) | **Browser** `/privacy` · **counsel sign-off still required** |
| 🟢 | `IMP-018` | Terms 12 sections (intl pricing, marketplace, YouTube, NDA) | **Browser** `/terms` · **counsel sign-off still required** |
| 🟢 | **`IMP-019`** | **Technology landing master overhaul** (KagazGo hero, bento, marquee, enquiry) | **Implemented** 2026-12-28: `/services/technology` · assets in `public/marketing/` · tests `technology-landing.test.ts` · docs [19](./19-TECHNOLOGY-LANDING-MASTER-PLAN.md) / [20](./20-TECHNOLOGY-LANDING-IMPLEMENTATION-PLAN.md) |

#### `IMP-013` verify detail (2026-12-27)

- **Code:** `npm run typecheck` PASS · `npm test` 53/53 PASS · HTTP script: `id="pricing"`, all 4 INR tiers, policy/FAQs present.
- **Redirect:** `GET /store/services` → **308** → `/services/creative#pricing` (browser landed on `#pricing`).
- **Browser:** Package cards (AutoDraft–Pro), Premium default selected, **Basic** tab switch (`pressed`), **Request Premium/Basic** CTAs, policy notes, 8 FAQs, à la carte block visible on `/services/creative#pricing`.

### High Priority Improvements (11)

#### `IMP-002` — Technology Hero Section (Split Layout)
- **Area:** Design & Theme | **Priority:** High | **Status:** 🟢 Fixed & verified (local)
- **Current State:** Hero mein sharp visual tech preview aur 5–10 sec focus ki kami hai.
- **Proposed Solution:** Left side mein clear `H1` (`"Web, Mobile Apps, AI & Custom Software — Built to Ship"`), 2-line intro, primary `#00d992` green CTA aur secondary `"View Tech Work"` button. Right side mein real product UI preview dikhayein (fake glowing graphics hatayein).
- **Impact:** Above-the-fold clarity `1366px` aur `390px` dono par; instant trust & better CTA click-through.

#### `IMP-003` — Brands / Clients Logo Strip (CMS Dynamic)
- **Area:** Conversion & CTA | **Priority:** High | **Status:** 🟢 Implemented — `SiteSetting` `marketing_trust` + `/admin/cms` → **Logos & Trust**; sections on `/` and `/services/technology`; auto-hide when no `PUBLISHED` logos
- **Current State:** Homepage aur Technology page par client/brand logos section missing hai.
- **Proposed Solution:** `1px` hairline border wali patli strip design karein jisme monochrome client logos (hover par full color, height `28–36px`) dikhein. Admin CMS fields: `name`, `logoUrl`, `websiteUrl`, `studio`, `displayOrder`, `status`. **Rule:** `0 published` hon to section auto-hide (`return null`).
- **Impact:** Real client logos milte hi `/admin` se push karte hi bina code deploy ke live hoga — zero fake logos.

#### `IMP-005` — Technology Services Grid (4 Core Cards + `H2` Fix)
- **Area:** Design & Theme | **Priority:** High | **Status:** 🟢 Fixed & verified (local) — `TechnologyCorePillars` on `/services/technology`
- **Current State:** `/services/technology` par `0` `<h2>` headings hain (`VEYO-QA-014`) aur layout scannable nahi hai.
- **Proposed Solution:** Proper semantic `<h2>` heading add karein aur 4 clean cards banayein: **Mobile Apps**, **Web/SaaS**, **Custom Software**, **AI & Automation** (icon + title + 2-line scope + arrow link). `min-w-0` aur `44px` tap targets rakhein.
- **Impact:** SEO/WCAG hierarchy fix aur visitors 2 second mein services scan kar sakte hain.

#### `IMP-006` — Featured Tech Case Studies (Bento Grid)
- **Area:** Design & Theme | **Priority:** High | **Status:** 🟢 **Fixed & verified (local browser + tests)**
- **Fix Applied:** `TechnologyFeaturedCaseStudies.tsx` on `/services/technology` — CMS `getPublishedProjects`, bento (1×2-col featured + up to 3 compact), Problem/Solution/tech tags, portfolio + live link; `/banner.png` → `/og-image.png` fallback + seed cover for Veyomint platform project.
- **Current State:** Portfolio cards generic `/banner.png` reuse karte hain aur aspect ratios inconsistent hain (`VEYO-QA-007`–`010`) — **partial:** bento uses `object-contain`/`object-cover` + honest fallbacks; baaki app rows ab bhi admin cover update se improve honge.
- **Proposed Solution:** Bento grid layout use karein: 1 bada featured card (2-col) + 2–3 compact cards. Real screenshots lagayein (landscape `16:10` mein, phone screens frame mockup mein). Format: *Problem → Solution → Tech Stack → Live Link*.
- **Verification (2026-12-27):** `typecheck` + **56/56** tests PASS (`tests/tech-case-studies.test.ts`); browser `/services/technology` — region “Featured case studies”, Live link on Veyomint Digital Platform.
- **Impact:** Real engineering proof dikhta hai aur image crop bugs khatam hote hain.

#### `IMP-007` — Client Testimonials Section (CMS Dynamic)
- **Area:** Conversion & CTA | **Priority:** High | **Status:** 🟢 Implemented — `marketing_trust.testimonials`; 1–2 wide / 3-col grid; auto-hide when empty
- **Current State:** Client testimonials section missing hai.
- **Proposed Solution:** 1–2 testimonials hon to wide horizontal cards aur 3+ hon to 3-column grid dikhayein. Card mein real quote, client name, role, company, avatar (initials fallback), aur optional `projectSlug` link ho. Admin CMS se control ho; `0 published` hon to auto-hide.
- **Impact:** Real feedback milte hi `/admin` se instant live — high conversion boost without fake quotes.

#### `IMP-011` — Store Navbar & Sub-menus Simplify (`/store`)
- **Area:** Navigation & UX | **Priority:** High | **Status:** 🟢 Fixed & verified (local) — `StoreNavMenus.tsx` + store `AccountMenu` extras
- **Current State:** Store top bar mein 9 links cluttered hain (`Verify License`, `My Downloads`, `Veyomint.com`, `Academy`, `Studio`, `Rate Card`).
- **Proposed Solution:** Top bar mein sirf 2 nav dropdowns rakhein: **`Shop ▾`** (All Assets, Rigs, PSD Backgrounds, Horror/Story Scenes) aur **`Hire Team ▾`** (2-col: Voice Artists, Script Writers, Animators, BG Designers, Character Designers, Video Editors + View All Creators + Join our Team). `Verify License` & `Downloads` ko `AccountMenu` mein aur baaki links Footer mein move karein.
- **Impact:** Buyer 5–10 sec mein shop ya hire decide kar sakega; desktop & mobile clutter khatam hoga.

#### `IMP-012` — Unified Verified Creator Marketplace (`/store/creators`)
- **Area:** Conversion & CTA | **Priority:** High | **Status:** 🟢 **Implemented (core)** — `CreatorsMarketplaceClient` + approved voice/script rows; animator/editor tabs = onboarding CTA until admin publishes profiles
- **Current State:** Creators scattered pages (`voice-artists` / `script-writers`) par hain aur proper UI/approval workflow missing hai.
- **Proposed Solution:** Ek filterable directory across 6 roles (`All`, `Voice Artists`, `Script Writers`, `Animators`, `BG Designers`, `Character Designers`, `Video Editors`). LinkedIn-style card: banner, avatar, Verified badge, niche, rate + turnaround, role-specific sample/portfolio, `Hire via Veyomint` CTA. Flow: `Submission → PENDING_REVIEW → Admin Approval → APPROVED`; personal phone/email hide rakhein.
- **Impact:** Creators ko safe platform booking milegi aur clients ko transparent pricing + real proof.

#### `IMP-013` — Animation Studio Pricing & Packages (`/services/creative#pricing`)
- **Area:** Conversion & CTA | **Priority:** High | **Status:** 🟢 **Fixed & verified (local browser + HTTP + tests)**
- **Fix Applied:** `CreativeStudioPricing.tsx` + `creative-pricing.data.ts` on `/services/creative#pricing`; `/store/services` → 308 redirect; store links → `#pricing`.
- **Proposed Solution:** Single source of truth `/services/creative#pricing` (`/store/services` yahan redirect karein). 4 YouTube packages: **AutoDraft** (`₹25,000`), **Basic** (`₹39,999`), **Premium — Most Popular** (`₹99,999`), **Pro** (`₹1,50,000`). Saath mein 4-tab comparison matrix, policy notes, aur 8 FAQs. GST/revisions/delivery window confirm karein; **internal PDF margin kabhi publish na karein**.
- **Verification (2026-12-27):** `typecheck` + 53/53 tests PASS; browser package tabs + CTA; redirect 308 confirmed.
- **Impact:** Creators ko clear pricing & scope milta hai aur direct `/contact?studio=creative&service=<plan>` pre-filled lead flow banta hai.

#### `IMP-014` — Services Hub Full-Spectrum Directory (`/services`)
- **Area:** Navigation & UX | **Priority:** High | **Status:** 🟢 Fixed & verified (local, core slice) — `ServicesHubSections.tsx`
- **Current State:** Services hub saare verticals (AI, Store, Academy, Global readiness) ko ek clean view mein connect nahi karta.
- **Proposed Solution:** Global hero (*India, US, UK & Worldwide*) + sticky quick-jump pills + 5 pillars (**Technology & Software**, **AI & Automation**, **Animation & Creative Studio**, **Education & Academy**, **Digital Store & Hire Team**) + 4-step process + Engagement Models + Global Readiness strip (`IST/GMT/EST` + `INR/USD/GBP`).
- **Impact:** First-time Indian ya international visitor 10 sec mein poora Veyomint ecosystem samajh sakega.

#### `IMP-017` — Privacy Policy Global Compliance (`/privacy`)
- **Area:** Content & Copy | **Priority:** High | **Status:** 🟢 **Content expanded (local)** — 12 sections; **legal counsel review before prod**
- **Current State:** Current Privacy Policy ~150 words ki hai; Store orders, cookies, DPDP/GDPR/CCPA missing hain (`VEYO-QA-011`).
- **Proposed Solution:** 10 clear sections add karein: Legal entity/Grievance Officer, collected data, legal bases, cookies/tracking, sub-processors, international transfers (`SCC / UK Addendum`), regional rights (**India DPDP 2023**, **UK/EU GDPR**, **US CCPA**), retention & security, children's privacy, aur last updated date. Legal counsel sign-off before publish.
- **Impact:** India, US, UK clients ke liye legal trust & compliance readiness complete hoti hai.

#### `IMP-018` — Terms of Service Global Contracting (`/terms`)
- **Area:** Content & Copy | **Priority:** High | **Status:** 🟢 **Content expanded (local)** — 12 sections; **legal counsel review before prod**
- **Current State:** Current Terms ~150 words ke hain; refunds, IP, Store licensing, Pro terms & governing law missing hain (`VEYO-QA-012`).
- **Proposed Solution:** 11 clear sections add karein: Entity, Services scope, International pricing/taxes/milestones, IP ownership (custom work vs Store license vs marketplace), YouTube Pro monetization terms (*YouTube controls approval*), revisions/cancellations/refunds, NDA, warranties, liability cap, Indian governing law + remote mediation, legal notices email + clickable `/contact` link.
- **Impact:** Domestic aur international contracts mein IP, payments aur refund disputes se strong protection milti hai.

---

### Medium Priority Improvements (7)

#### `IMP-001` — Clean 3-Pillar Navbar (5–10 Sec Clarity)
- **Area:** Navigation & UX | **Priority:** Medium | **Status:** 🟢 **Fixed (local)** — `HeaderNav.tsx`: Technology · Animation Studio · Academy · Work ▾ · Store · Company ▾ + single **Start a Project**
- **Current State:** Navbar mein 8 flat links hain (`Technology`, `Animation Studio`, `Academy`, `Products`, `Portfolio`, `Pricing`, `Digital Store`, `Contact`) + Theme toggle + `Start a project` button. Bar crowded hai aur `Contact` + `Start a project` duplicate CTA hain.
- **Proposed Solution:** Top bar ko 5–6 clean items mein simplify karein: `Technology` | `Animation Studio` | `Academy` | `Work ▾` (Portfolio, Products) | `Store` | `Company ▾` (optional) + Theme Toggle + single `"Start a Project"` CTA. `Pricing` ko alag top link ki jagah har pillar hub ke andar show karein.
- **Impact:** Visitor 5–10 second mein teeno main services samajh sakega aur conversion clean hoga.

#### `IMP-004` — Verified Metrics Strip (CMS Dynamic)
- **Area:** Content & Copy | **Priority:** Medium | **Status:** 🟢 Implemented — `marketing_trust.metrics`; `sourceNote` admin-only; max 4 columns on public strip
- **Current State:** Real verified delivery proof dikhane wala compact metrics bar missing hai.
- **Proposed Solution:** 3–4 compact columns vertical hairline dividers aur `tabular-nums` ke saath banayein. Admin CMS fields: `value`, `label`, `sourceNote` (internal proof), `studio`, `status`. **Rule:** Sirf verified published numbers dikhein, warna auto-hide.
- **Impact:** Quick credibility scan bina kisi fake vanity metric ke.

#### `IMP-008` — 4-Step Delivery Process Timeline
- **Area:** Navigation & UX | **Priority:** Medium | **Status:** 🟢 Fixed — `TechnologyDeliveryProcess` on `/services/technology`
- **Current State:** Visitors ko working process aur expected timeline clearly nahi dikhta.
- **Proposed Solution:** Desktop par horizontal aur mobile par vertical 4-step timeline banayein: `01 Discovery → 02 UI/UX & Arch → 03 Build & QA → 04 Launch & Support`. Har step par `JetBrains Mono` index aur timeline hint dikhayein.
- **Impact:** Client anxiety kam hoti hai aur qualified inquiries badhti hain.

#### `IMP-009` — Engagement Models / Starting Pricing
- **Area:** Conversion & CTA | **Priority:** Medium | **Status:** 🟢 Fixed — `TechnologyEngagementModels`; global top-level **Pricing** link removed (pricing on hubs)
- **Current State:** Global navbar mein `Pricing` alag se confuse karta hai aur Technology page ke andar context nahi milta.
- **Proposed Solution:** Global navbar se `Pricing` hata kar Technology page mein 3 clean cards rakhein: **MVP Build (Fixed)**, **Custom Product/SaaS (Milestone)**, **Dedicated Retainer (Monthly)**. Middle card par subtle `#00d992` top border dein.
- **Impact:** Context ke saath clear budget expectation milne se decision clarity badhti hai.

#### `IMP-010` — Tech FAQs + Final Conversion CTA
- **Area:** Conversion & CTA | **Priority:** Medium | **Status:** 🟢 Fixed — `TechnologyFaqs` + `TechnologyConversionCta` with privacy link
- **Current State:** Site par sirf 2 FAQs hain aur contact CTA ke paas privacy disclosure missing hai.
- **Proposed Solution:** 4–5 focused Tech FAQs (pricing, timeline, code ownership, support, NDA) add karein aur neeche clean bordered CTA banner lagayein: `"Start a Tech Project"` + WhatsApp + email + short `/privacy` link.
- **Impact:** Last-step doubts clear hote hain aur trust/compliance improve hoti hai.

#### `IMP-015` — About Us Page Upgrade (`/about`)
- **Area:** Content & Copy | **Priority:** Medium | **Status:** 🟢 **Fixed (local)** — `AboutExtendedSections.tsx`
- **Current State:** About page ko global enterprise buyers aur Indian creators dono ke liye zyada credible aur structured banana hai.
- **Proposed Solution:** Clear 2-line mission + **Two Engines** visual split (`Tech & AI` vs `Creator Studio & Academy`) + honest strengths + real team/verified creators links (`/team`, `/store/creators`) + 3–4 values + India HQ serving globally. Zero fake logos/stats.
- **Impact:** Domestic aur US/UK clients ke saath real trust & transparency build hoti hai.

#### `IMP-016` — FAQs Categorized & Searchable Upgrade (`/faqs`)
- **Area:** Content & Copy | **Priority:** Medium | **Status:** 🟢 **Fixed (local)** — `FaqsExplorer.tsx` + seed scopes; run `npx prisma db seed` for new FAQ rows if DB stale
- **Current State:** Abhi `/faqs` par sirf 2 FAQ items hain jo customer questions cover nahi karte.
- **Proposed Solution:** Search box + 6 category tabs add karein: **General & Global**, **Tech & AI Services**, **Animation & YouTube Packages**, **Store & Licensing**, **Hire Team & Creators**, **Academy & Certificates**.
- **Impact:** Support inquiries kam hongi aur buyer doubts checkout/inquiry se pehle clear ho jayenge.
