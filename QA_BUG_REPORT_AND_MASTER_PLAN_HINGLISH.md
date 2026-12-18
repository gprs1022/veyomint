# Veyomint — Complete QA Bug Report, Step-by-Step Fixes & Store Module Master Plan (Hinglish)

> **Date:** 19 December 2026  
> **Live Site Tested:** `https://veyomint.com`  
> **Codebase Audited:** `d:\veyomint` (`main` @ `6174a02`)  
> **Status:** Audit complete — abhi `src/` ya `prisma/` me koi code change nahi kiya gaya hai. Pehle bugs fix karenge, phir Creative Studio + `store.veyomint.com` build karenge.

---

## 1. Quick Summary (Abhi Tak Kya Test Hua?)

Humne **3 live browser QA tests** + **code-level security/architecture audit** kiye:
1. **Public Site QA** (Desktop `1440×900` + Mobile `360px`, Light & Dark mode) — [recording.mp4](file:///C:/Users/pc/.gemini/antigravity/brain/db66dbae-368c-4699-9829-5b863bc9769b/recording.mp4)
2. **Student & Super Admin / Academy Admin / Legacy Admin QA** — [recording_2.mp4](file:///C:/Users/pc/.gemini/antigravity/brain/db66dbae-368c-4699-9829-5b863bc9769b/recording_2.mp4)
3. **Fresh Registration + Live Gmail Delivery Test** — [recording_3.mp4](file:///C:/Users/pc/.gemini/antigravity/brain/db66dbae-368c-4699-9829-5b863bc9769b/recording_3.mp4), [recording_4.mp4](file:///C:/Users/pc/.gemini/antigravity/brain/db66dbae-368c-4699-9829-5b863bc9769b/recording_4.mp4), [recording_5.mp4](file:///C:/Users/pc/.gemini/antigravity/brain/db66dbae-368c-4699-9829-5b863bc9769b/recording_5.mp4), [recording_6.mp4](file:///C:/Users/pc/.gemini/antigravity/brain/db66dbae-368c-4699-9829-5b863bc9769b/recording_6.mp4)

### Jo Cheezein Already Sahi Kaam Kar Rahi Hain ✅
- **Registration API & Validation (`8/8 PASS`):** Empty/invalid form block, `201 Created`, duplicate email `409`, login before verify `403`, resend email `200`, wrong password anti-enumeration `401`, invalid token `400`, forgot password `200`.
- **Cross-Role Security:** Student account se `/super-admin`, `/academy-admin`, `/admin` kholne par cleanly `/academy/dashboard` par redirect hua (koi admin data leak nahi hua).
- **Mobile `360px` Overflow:** `/`, `/services/creative`, `/products/kagazgo`, `/academy`, `/login`, `/contact` par koi horizontal overflow nahi hai.
- **Admin Login & Revenue:** Super Admin dashboard revenue `₹7,998` (`₹4,999 + ₹2,999`) exact match karta hai.
- **Security Headers:** `no-store, private`, `nosniff`, `X-Frame-Options: DENY`, HSTS, `x-request-id` properly aa rahe hain.
- **Custom 404:** Unknown route par proper HTTP `404` mil raha hai.

---

## 2. Saare Bugs & Step-by-Step Fixes (Priority Wise)

---

### 🔴 P0 — Critical Bugs (Sabse Pehle Fix Karna Zaroori Hai)

#### Bug P0-1: Saare 5 `/blog/*` Detail Pages Crash Ho Rahe Hain
- **Kya Problem Hai:** `/blog` list khulti hai, par kisi bhi article par click karo to `"Something went wrong — We could not load this page right now."` aa jata hai aur `document.title` blank ho jata hai.
- **Asli Reason:** `getPublishedBlogPostBySlug()` ([cms.repo.ts](file:///d:/veyomint/src/modules/cms/cms.repo.ts#L427-L461)) `unstable_cache` use karta hai jo `Date` objects (`publishedAt`, `updatedAt`) ko JSON string me badal deta hai. Phir [blog/\[slug\]/page.tsx](file:///d:/veyomint/src/app/(public)/blog/[slug]/page.tsx#L27-L28) seedha `.toISOString()` call karta hai, jisse `TypeError` crash hota hai.
- **Step-by-Step Fix:**
  1. Ek chhota helper `toIsoString(val: Date | string | null | undefined)` banao jo `Date` aur `string` dono safely handle kare.
  2. `blog/[slug]/page.tsx` me `publishedAt` & `updatedAt` ko usi helper se pass karo.
  3. `buildBlogPostingJsonLd()` check karo ki wo bhi `Date | string` safely accept kare.
  4. Unit test add karo cached string date case ke liye.

#### Bug P0-2: Real Users Ko Verification Email Nahi Mil Raha (`veyomint@gmail.com` Confirmed Fail)
- **Kya Problem Hai:** Live `veyomint@gmail.com` register karne par API `201` deta hai aur UI bolta hai *"We sent a verification link"*, lekin Gmail ke Inbox, All Mail aur Spam me **koi email nahi aaya**.
- **3 Asli Reasons:**
  1. **Vercel `EMAIL_FROM` sandbox mode me hai:** `onboarding@resend.dev` sirf Resend account owner (`pradeep1022gprs@gmail.com`) ko hi mail bhej sakta hai; baaki sabko Resend `403` reject kar deta hai.
  2. **Silent `DONE` bug ([outbox.service.ts](file:///d:/veyomint/src/modules/cms/outbox.service.ts#L68-L85)):** Agar production me `RESEND_API_KEY` missing ho, to code error throw karne ke bajay job ko **`DONE`** mark kar deta hai.
  3. **Error swallow & slow cron:** `tryDispatchOutboxJobNow()` ([auth.service.ts](file:///d:/veyomint/src/modules/auth/auth.service.ts#L102)) errors nigal jata hai, aur [vercel.json](file:///d:/veyomint/vercel.json#L5-L10) me retry cron sirf din me 1 baar (`0 3 * * *`) chalta hai.
- **Step-by-Step Fix:**
  1. **Aapko karna hai:** `https://resend.com/domains` par `veyomint.com` add karke Hostinger DNS me SPF/DKIM records daalo aur Verify karo.
  2. **Vercel Production Env update karo:**
     - `RESEND_API_KEY` = active Resend API key
     - `EMAIL_FROM` = `Veyomint <noreply@veyomint.com>` *(code `EMAIL_FROM` padhta hai, `RESEND_FROM` nahi)*
     - `EMAIL_REPLY_TO` = `veyomint@gmail.com`
  3. **Code fix:** `outbox.service.ts` me agar `NODE_ENV === "production"` aur `RESEND_API_KEY` missing ho to explicit error throw karo (silent `DONE` band).
  4. Outbox retry cron frequency badhao (ya Vercel Hobby limit ke hisaab se best interval + manual retry button `/super-admin` me).
  5. Deploy ke baad `veyomint@gmail.com` par **Resend Verification Email** click karke inbox → verify → login test complete karo.

#### Bug P0-3: Razorpay Production Config Adhoora Hai
- **Kya Problem Hai:** Live Vercel par Razorpay **Test Mode (`rzp_test_...`)** me hai aur **`RAZORPAY_WEBHOOK_SECRET` unset** hai — isse webhook signature check hamesha `401` fail hoga (refund auto-revoke aur webhook fallback kaam nahi karega).
- **Step-by-Step Fix:**
  1. Razorpay Dashboard me webhook banao: `https://veyomint.com/api/webhooks/razorpay` (events: `payment.captured`, `order.paid`, `refund.processed`).
  2. Vercel Env me `RAZORPAY_WEBHOOK_SECRET` add karo.
  3. Live students se real payment lene se pehle Test keys hata kar **Live keys (`rzp_live_...`)** set karo aur `store.veyomint.com` domain bhi whitelist karo.

#### Bug P0-4: Multi-Tenant Foreign Key Security Gaps ([academy-admin.service.ts](file:///d:/veyomint/src/modules/academy/academy-admin.service.ts#L340-L924))
- **Kya Problem Hai:** Kuch Academy Admin mutations check nahi karte ki pass kiye gaye `batchId`, `teacherId`, `userId` ya invoice ka `courseId` usi admin ki assigned academy ka hai ya nahi:
  - `registerStudentInAcademy`: `batchId` check missing
  - `createBatchInAcademy`: `teacherId` check missing
  - `createSessionInAcademy`, `createMaterialInAcademy`, `createAssignmentInAcademy`, `createAssessmentInAcademy`, `issueCertificateInAcademy`: `batchId` check missing
  - `createInvoiceInAcademy`: `batchId` & `courseId` check missing
  - `markAttendanceInAcademy`: `userId` check missing
- **Step-by-Step Fix:**
  1. 3 chhote reusable guards banao: `assertBatchInAcademy(academyId, batchId, courseId?)`, `assertTeacherInAcademy(academyId, teacherId)`, `assertUserInAcademy(academyId, userId)`.
  2. In saare functions me DB write se pehle unhe call karo.
  3. Vitest me cross-tenant rejection test add karo.

#### Bug P0-5: CSV Formula Injection ([reports/route.ts](file:///d:/veyomint/src/app/api/academy-admin/reports/route.ts#L8-L11))
- **Kya Problem Hai:** `csvCell()` quotes escape karta hai par agar koi student name `=cmd|...`, `+`, `-`, `@`, `\t`, `\r` se start ho to Excel/Sheets formula execute ho sakta hai.
- **Step-by-Step Fix:** Leading `=`, `+`, `-`, `@`, `\t`, `\r` detect karke cell ko single quote `'` prefix karo (`'=...`).

---

### 🟠 P1 — High Severity Bugs (Important Functionality, Hydration & Light Mode)

#### Bug P1-1: React Hydration Error `#418` on `/super-admin/seo`
- **Kya Problem Hai:** Super Admin SEO page load par browser console me `Minified React error #418` throw hota hai (SSR HTML aur client text mismatch — usually `toLocaleDateString()` / timezone formatting mismatch ya dynamic number formatting).
- **Step-by-Step Fix:**
  1. `/super-admin/seo` ke client/server components me saare date/time renders ko explicit `timeZone: "Asia/Kolkata"` / ISO format (ya `suppressHydrationWarning`) do.
  2. Build + browser console check karke zero hydration errors confirm karo.

#### Bug P1-2: Student Ko Internal Admin Setup Note Dikh Raha Hai
- **Kya Problem Hai:** `/academy/dashboard/2d-character-animation-fundamentals` me enrolled student ko dikhta hai:  
  `Batch note: Set your live WhatsApp and Telegram invite URLs from /admin/academy before opening enrollment.`
- **Step-by-Step Fix:**
  1. DB me us batch ka placeholder `communityNotes` turant clear karo (ya real student-friendly welcome note daalo).
  2. Code me guard/cleanup check karo taaki default seed me kabhi internal admin instruction `communityNotes` me na jaaye.

#### Bug P1-3: `/academy/billing` — No Download/Print Receipt Button + Missing Invoice Row
- **Kya Problem Hai:** Copy bolti hai *"download/print official Razorpay enrollment receipts"*, par buttons exist nahi karte. Saath hi **2 Payment Receipts** (`VEY-2026-01001`, `VEY-2026-01002`) hain par **Fee Invoice** sirf 1 (`INV-VEY-2026-01002`) dikh raha hai.
- **Step-by-Step Fix:**
  1. Har paid receipt ke liye printable route `/academy/billing/receipt/[orderId]` (ya clean `window.print()` modal with print CSS) add karo.
  2. Order fulfillment transaction me check karo ki `FeeInvoice` bhi 1:1 create ho (aur purane paid order ke liye missing invoice backfill script / migration check karo).

#### Bug P1-4: 3D Hero White Box in Dark Mode + Nearly Black Core Sphere
- **Kya Problem Hai:** `/` par Dark Mode me 3D hero canvas ka background solid **white box** dikhta hai, aur center sphere dono modes me kaafi black dikhta hai. Console me `THREE.Color: Unknown color transparent` warning aa rahi hai.
- **Step-by-Step Fix:**
  1. Three.js `<color attach="background" args={["transparent"]} />` hata kar `gl={{ alpha: true, antialias: true }}` use karo.
  2. Lighting / hemisphereLight + emissive/metalness balance karo taaki center sphere Dark & Light dono modes me premium dikhe.
  3. Deprecated `THREE.Clock` warning ko R3F compatible setup se clean karo.

#### Bug P1-5: Light Mode Contrast Bugs (Multiple Pages)
- **Kaha Hai Problem:**
  - `/academy` & Student Portal sub-header links (`Veyomint Academy Portal`, `My Courses`, pills) — bright mint on white
  - [MarkdownContent.tsx](file:///d:/veyomint/src/components/cms/MarkdownContent.tsx#L22-L82) — `bg-white/10 text-cyan-200`, `text-cyan-300`, `text-cyan-100`
  - [JobApplicationForm.tsx](file:///d:/veyomint/src/components/cms/JobApplicationForm.tsx#L61-L75) — `text-emerald-300`, `text-red-200`
  - [courses/\[slug\]/page.tsx](file:///d:/veyomint/src/app/academy/courses/[slug]/page.tsx#L90-L216) — `text-emerald-300`, `text-cyan-300`
  - [checkout/\[slug\]/page.tsx](file:///d:/veyomint/src/app/academy/checkout/[slug]/page.tsx#L53-L95) — `text-emerald-300`, `text-cyan-200`, `text-red-300`
- **Step-by-Step Fix:** Saare hardcoded light-on-dark Tailwind classes replace karke semantic CSS tokens (`--accent-creative-ink`, `--accent-tech-ink`, `--bg-code`, `--text-primary`, `text-red-600 dark:text-red-300` equivalent tokens) use karo.

#### Bug P1-6: Soft 404s & Missing Live Content (`/portfolio/scary-crow-chalawa`, `/team/sandeep-singh`)
- **Kya Problem Hai:** Dono URLs HTTP `200 OK` return karte hain `"Not Found"` title aur blank `<h1>` ke saath (kyunki Neon prod DB me records missing hain). `/services/creative` par **Character Vault** bhi missing hai.
- **Step-by-Step Fix:**
  1. Missing slugs ke liye proper HTTP `404` return hone do (Next.js App Router me `notFound()` behavior verify karo).
  2. **Phase CS-1** me Sandeep Singh ka verified profile + 5 Creative Studio projects (with YouTube embeds) + 12-Character Vault prod DB me seed karo.

#### Bug P1-7: Session Hardening & Rate-Limit Reliability
- **Kya Problem Hai:**
  - [session.ts](file:///d:/veyomint/src/lib/auth/session.ts#L30-L115): `User.tokenVersion` check nahi hota; cookie me `domain` option nahi hai (jo `store.veyomint.com` single-sign-on ke liye zaroori hoga).
  - [http.ts](file:///d:/veyomint/src/lib/http.ts#L140-L148): `getClientIp()` blindly pehla `x-forwarded-for` header trust karta hai.
  - Rate limiter in-memory `Map` hai (serverless lambda cold start par reset ho jata hai).
- **Step-by-Step Fix:**
  1. `Session` lookup me `tokenVersion` match check ya explicit session invalidation ensure karo.
  2. Production me cookie `domain` configurable env (`AUTH_COOKIE_DOMAIN=".veyomint.com"`) add karo taaki `veyomint.com` aur `store.veyomint.com` dono par ek hi login chale.
  3. `getClientIp()` me `x-vercel-forwarded-for` / `x-real-ip` ko priority do.
  4. Optional next step: DB/Upstash Redis rate limiter critical auth routes ke liye.

#### Bug P1-8: Academy Checkout & Admin UI Edge Cases
- **Kya Problem Hai:**
  - [checkout/\[slug\]/page.tsx](file:///d:/veyomint/src/app/academy/checkout/[slug]/page.tsx#L94-L108): `seatsFull` check missing hai.
  - [CheckoutClient.tsx](file:///d:/veyomint/src/components/academy/CheckoutClient.tsx#L171-L182): Unconfigured state me students ko `RAZORPAY_KEY_ID` aur `.env` naam leak ho rahe hain.
  - `assignStudentEnrollmentInAcademy` `REVOKE` action ([academy-admin.service.ts](file:///d:/veyomint/src/modules/academy/academy-admin.service.ts#L613-L620)) bina enrollment exist kiye unhandled Prisma `P2025` (`500`) throw karta hai.
  - `AcademyAdminPortalClient.tsx` me `CREATE_COURSE`, `GRADE_SUBMISSION`, `MARK_ATTENDANCE`, `CREATE_ASSESSMENT`, aur `ClassSession` edit (`recordingUrl`) ka UI missing hai. `CourseModule` / `CourseLesson` CRUD API+UI bhi missing hai.
- **Step-by-Step Fix:**
  1. `checkout/[slug]/page.tsx` me `seatsFull` check lagao + optional Batch selector.
  2. `CheckoutClient.tsx` me generic user-friendly message dikhao (*"Online checkout is temporarily unavailable"*).
  3. `REVOKE` me pehle `findUnique` check karke clean `NotFoundError` (`404`) throw karo.
  4. Missing Academy Admin forms next phase me wire karo (jab Academy scale karo).

---

### 🟡 P2 — Medium Bugs (Admin UX, SEO Duplicates & Prefills)

| # | Bug | Step-by-Step Fix |
| --- | --- | --- |
| **P2-1** | **Admin sidebars (`/super-admin`, `/academy-admin`, `/admin`) me Sign Out aur Theme Toggle nahi hai** | Shared `AdminUtilityFooter` (Sign Out + `ThemeToggle` + Back to Super Admin link) teeno shells me add karo. |
| **P2-2** | **`/admin` KPI shows `"Upcoming Live Classes: 0"`** (jabki 2 `SCHEDULED` sessions hain) | KPI query ka `startsAt >= now` / `status === SCHEDULED` filter fix karo. |
| **P2-3** | **Browser autofill overwrites "Create Academy Admin" form** with Super Admin creds | Form par `autoComplete="off"` aur email/password inputs par `autoComplete="new-password"` lagao. |
| **P2-4** | **`/super-admin` me Edit Academy & Delete Announcement nahi hai** | `PATCH /api/super-admin/academies/[id]` + Edit modal (name, tagline, plan tier, subscription) aur Announcement delete button add karo. |
| **P2-5** | **`/admin/academy` scheduled sessions me Course name & Date/Time missing** | Session row me `course.title`, `batch.name`, aur `startsAt` (IST) dikhao. |
| **P2-6** | **`/reset-password` (no token) me koi link back nahi** + success banner missing | `"Request a new reset link"` (`/forgot-password`) + `"Back to Sign In"` link add karo, aur success par `/login?reset=1` redirect karke green banner dikhao. `LoginForm` ke Forgot Password link me `callbackUrl` preserve karo. |
| **P2-7** | **`/contact?service=2d-animation` dropdown prefill nahi karta** | Query param mapping add karo (`2d-animation` → `animation`) + initial state sync. |
| **P2-8** | **Oversized SEO `<title>` tags & duplicate brand suffix** (`77` chars on 3D Blender course, `75` chars on 2D course, `/locations` `74`, `/services/technology` `68`, `/careers`, `/academy-admin`) | `generateMetadata()` titles ko `<= 60` chars me trim karo aur double `Veyomint` suffix hatao. |
| **P2-9** | **Semrush 94 duplicate metadata errors** (query-param filter URLs `/contact?...`, `/blog?category=...`, `/products?category=...`, `/faqs?scope=...`, `/portfolio/animation?discipline=...`) | Filter params present hone par `robots: { index: false, follow: true }` + base canonical URL emit karo. |
| **P2-10** | **`RedirectRule` DB table unused hai** | `getActiveRedirectForPath()` ko runtime handling me wire karo. |
| **P2-11** | **`/admin/cms` me `creative_showcase` editor nahi hai** | Phase CS-2 me `CreativeShowcaseManager.tsx` add karo (`/admin/cms/page.tsx` me `creative_showcase` load karke). |
| **P2-12** | **`/services/creative` Featured grid imbalance** (1 card in multi-column grid) | Phase CS-1 me 5 verified animation case studies populate karo. |
| **P2-13** | **Legacy `/admin/academy` oldest academy attach karta hai** | Academy dropdown select add karo (Super Admin ke liye). |

---

### 🟢 P3 — Low Bugs (Accessibility, Warnings & Polish)

- **ThemeToggle `aria-pressed` inverted:** [ThemeToggle.tsx](file:///d:/veyomint/src/components/layout/ThemeToggle.tsx#L43-L44) me `aria-pressed` fix karo (ya drop karke clear `aria-label` rakho).
- **Form Labels / `id` / `name` / `autocomplete`:** `/register`, `/forgot-password`, `/contact`, `/academy/profile`, student support form, `/academy-admin`, `/admin/academy` par proper `htmlFor`, `id`, `name`, `autoComplete` jodo.
- **`/register` UX:** Optional **show/hide password** toggle aur **Confirm Password** field add karo.
- **Duplicate course thumbnails:** Dono Academy courses `/banner.png` share kar rahe hain — alag custom thumbnails lagao.
- **Double colons & 404 `<title>`:** `/products/kagazgo/privacy` & `/support` ke `<h1>` me double colon fix karo; `/not-found.tsx` ko proper title `"Page Not Found | Veyomint"` do.
- **`/super-admin` Announcements empty state & `360px` nav clip:** Blank space ki jagah empty state message aur mobile nav padding/label polish karo.
- **Unused `src/lib/env.ts`:** `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` add karke clean env schema rakho.
- **SEO Health warnings (25):** `/super-admin/seo` me flagged `23× IMAGE_MISSING`, `1× DESCRIPTION_SHORT` (`/portfolio/career-charm-learning-platform`), `1× TITLE_TOO_LONG` clean karo.

---

## 3. Master Implementation Plan — Creative Studio + `store.veyomint.com` Store Module

### Architecture Decision (`₹0` Extra Infra)
- **`veyomint.com`** → Main Tech Company, Creative Agency Studio & Veyomint Academy (clean, premium B2B positioning; koi sasta discount popup nahi).
- **`store.veyomint.com`** → Dedicated Digital Assets & Creator Marketplace (inspired by `kiyugraphix.in` validated features — **same Next.js codebase** me hostname routing `src/middleware.ts` se `/store/*` par rewrite hoga).
- **Fayde:** Ek hi Neon PostgreSQL DB, ek hi Student/Buyer login (`AUTH_COOKIE_DOMAIN=".veyomint.com"`), ek hi Razorpay webhook, ek hi Resend email outbox, aur unified `/admin/store`. Future me alag repo me split karna ho to zero schema rewrite.

---

### Phase 0 — Critical & High Bug Fix Batch (Pehle Ye Karenge)
1. **P0-1:** `/blog/*` `.toISOString()` crash fix.
2. **P0-2 (code side):** `outbox.service.ts` silent `DONE` fix + cron review. *(User side: Resend DNS verify + Vercel `EMAIL_FROM` update.)*
3. **P0-4 & P0-5:** `academy-admin.service.ts` multi-tenant FK checks + CSV formula injection fix.
4. **P1-1:** `/super-admin/seo` React hydration `#418` fix.
5. **P1-2 & P1-3:** Internal batch note cleanup + Receipt Print/Download view + missing invoice backfill check.
6. **P1-4 & P1-5:** 3D hero Dark Mode white box + lighting fix + saare Light Mode contrast fixes.
7. **P1-7 & P1-8:** `AUTH_COOKIE_DOMAIN`, `getClientIp()`, `seatsFull` check, `CheckoutClient` env leak fix, `REVOKE` `P2025` fix.
8. **P2-1 to P2-9:** Admin sidebars Sign Out + Theme Toggle, `/admin` KPI fix, Create Academy Admin autofill fix, `/reset-password` link, `/contact` prefill, SEO title trimming + query-param `noindex, follow`.

---

### Phase CS-1 — Creative Studio Full Hydration (`sandeepsinghs.netlify.app`)
- `creativeShowcaseSchema` extend karo ([cms.types.ts](file:///d:/veyomint/src/modules/cms/cms.types.ts)) & [prisma/seed.ts](file:///d:/veyomint/prisma/seed.ts) update karo:
  - **4-Frame Hero Viewport** (`sandeep-profile.jpg`, `scary-kaala-chakra.png`, `vidhi-ka-vidhan.png`, `char-sadhu-4pose.png`) + **Playable Showreel Modal** (`YouTubeFacadeModal.tsx`).
  - **Verified Metrics:** `507K+` Views, `120+` Videos, `1,129+` Subscribers, `24 FPS Adobe Animate CC`.
  - **10-Video YouTube Network Showcase** (`@ScaryCrow-v8v` + `@ToonAcharya` embeds/playlist).
  - **6 Instagram Reels & Sketchbook Cards** (`@toonacharya`).
  - **12-Character Rig Vault (`CreativeCharacterVault.tsx`):** `rigType`, `keyPoses`, `viewport`, `storyRoots` + modal inspect.
  - **5 Flagship Portfolio Case Studies:** `scary-crow-chalawa`, `rahasyamayi-lakadhara`, `raja-ka-bhram`, `garib-ki-barish`, `premanand-shorts-and-cutout` (Storyboard Beats + Pipeline + YouTube embeds).
  - **Sandeep Singh Team Profile**, **Telegram Guild (`t.me/Toonacharya`)**, Academy link, aur `https://store.veyomint.com` cross-link CTA.

### Phase CS-2 — Scope Estimator & Visual Admin CMS
- **`CreativeScopeEstimator.tsx`:** Selectable discipline, runtime/rig toggles, budget brackets (`₹5K–₹15K` → `₹75K+`), one-click `/contact?studio=creative&...` ya WhatsApp brief handoff.
- **`CreativeShowcaseManager.tsx` (`/admin/cms`):** Hero slides, Showreel ID, Metrics, Pipeline steps, Character Vault + media upload, YouTube playlist aur IG Reels ka poora visual CRUD.

---

### Phase ST-1 — Store PostgreSQL Schema (`0005_creative_store_subdomain`)
Explicit Prisma migration (never `db push`) with 6 naye tables:
1. **`StoreAsset` (`store_assets`):** Digital products (`CHARACTER_RIG`, `PSD_BACKGROUND`, `HORROR_BG`, `ANIMATION_ASSET`, `INTRO_SCENE`, `BUNDLE`), SKU, pricing, compare-at price, format (`FLA`, `PSD`), quality (`4K`/`8K`), file size, preview GIF, gallery, download key, maxDownloads (`5`), ratings, status.
2. **`StoreOrder` & `StoreOrderItem`:** Multi-item cart checkout, guest ya logged-in buyer info, coupon discount, Razorpay IDs, status, `idempotencyKey`.
3. **`AssetLicense`:** Unique **16-char license key (`XXXX-XXXX-XXXX-XXXX`, bina `0, O, 1, I`)**, `downloadCount / maxDownloads`, `isRevoked`, issuedAt.
4. **`StoreCoupon`:** Non-stackable promo codes (`PERCENT` / `FIXED_MINOR`), min order, usage limit, expiry.
5. **`StoreReview`:** Verified buyer ratings & comments.
6. **`VoiceArtist` & `ScriptWriter`:** Audio demo samples, rate/min, A4 paginated script samples, filters.

### Phase ST-2 — Storefront Shell, Shop & Product Pages (`/store/*`)
- Hostname routing in `src/middleware.ts` (`store.veyomint.com` → `/store/*`; local testing `/store/*` par seedha kaam karega).
- Dedicated header (promo coupon bar, Light/Dark toggle, nav, **Slide-Over Cart Drawer**, cross-links to `veyomint.com/academy` & `/services/creative`).
- **`/store/shop` & `/store/categories`:** Search, category counts, price filter, sorting, GIF previews, watermark helper, accurate `-XX%` discount badges.
- **`/store/shop/[slug]`:** Multi-image lightbox, technical specs, bilingual (`EN + HI`) copyright notice, Add to Cart + auto-open drawer, reviews, related assets.

### Phase ST-3 — Cart, Coupons, Razorpay Checkout & Instant License Delivery
- 3-step stepper (`1 Cart → 2 Checkout → 3 Download`).
- `POST /api/store/coupons/validate` (strictly non-stackable single coupon).
- `POST /api/store/checkout` + callback verify + existing `/api/webhooks/razorpay` extended (`notes.scope === "store"`).
- Transaction me unique license key generate + Resend outbox email receipt.
- **`/store/account`:** Purchased Downloads proxy (`/api/store/download/[licenseId]` enforcing `downloadCount < maxDownloads`), Active Licenses, **Printable Commercial License Certificate PDF**.
- **`/store/verify-license`:** Public key checker (`R*** S*****` masked name, status) + **4-Step YouTube Copyright Dispute Guide & 1-click Copy Reply**.

### Phase ST-4 — Voice Artists, Script Writers, Rate Card & Utilities
- **`/store/voice-artists`:** Facet filters (language, gender, style, price), modal, **Sticky Bottom Audio Demo Player**, WhatsApp booking link.
- **`/store/script-writers`:** Search/genre filter + **Split-Pane A4 Script Sample Reader Modal** (pagination, Print/Save PDF, WhatsApp inquiry).
- **`/store/services`:** Transparent creative starting rate card + floating FAQ helper widget.

### Phase ST-5 — Unified Admin Store Manager (`/admin/store`) & Launch Verification
- `requireSuperAdmin()` protected CRUD for Store Assets, Coupons, Licenses (inspect/revoke/re-issue), Voice Artists, Script Writers, Orders & Downloads metrics.
- Final verification gate: `tsc --noEmit`, `eslint .`, `vitest run`, `next build`, Playwright E2E, aur live Chrome QA on both `veyomint.com` and `store.veyomint.com`.

---

## 4. Aapke Liye Cleanup & Security Checklist
1. **Password Rotate:** `admin@veyomint.com` ka default password (`ChangeMeImmediately!2026`) turant change karein.
2. **Test Users Cleanup (DB / `/super-admin`):**
   - `qa-reg-test-20261219@example.com` (`id: 2a6734d2-44ce-48cd-a5c0-60e7fbeae1f0`)
   - `veyomint@gmail.com` (`id: 7a9d16ee-1d0b-4838-bdae-7fa892585f7c`) — *(isko email verify test complete karne ke baad delete ya rakhein, jaise aap chahein)*.
3. **Hostinger + Vercel + Resend + Razorpay Setup:**
   - Resend: `veyomint.com` domain verify → Vercel `EMAIL_FROM="Veyomint <noreply@veyomint.com>"`
   - Hostinger DNS: `CNAME` `store` → `cname.vercel-dns.com` (jab Store launch karna ho)
   - Vercel Domains: `store.veyomint.com` add karein
   - Razorpay: Webhook URL + `RAZORPAY_WEBHOOK_SECRET` add karein + launch pe Live keys lagayein

---

## 5. Start Karne Se Pehle 4 Confirmations
Coding start karne se pehle bata dijiye:
1. **Subdomain name:** **`store.veyomint.com`** final karein? (ya `assets.veyomint.com`?)
2. **Starter Store Assets:** Sandeep ki real `public/creative/` artwork se `4–6` sample asset listings (`₹199–₹2,999`) seed kar dein? (Baad me aap `/admin/store` me real `.FLA`/`.PSD` zip attach kar sakte ho.)
3. **Voice Artists & Script Writers launch mode:** Real artists milne tak *"Apply as Verified Creator / Coming Soon Empty State"* rakhein ya abhi koi real artist names/audio denge?
4. **Execution order:** Pehle **Phase 0 (saare QA bug fixes)** karke live deploy & verify karein, phir **CS-1/CS-2**, aur uske baad **ST-1 → ST-5** start karein?
