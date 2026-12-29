# Image Optimization QA Report — Veyomint

## Automated Checks Run (2026-12-29)

- `npm run typecheck` (`tsc --noEmit`): **PASS** (0 errors)
- `npx vitest run tests/imagekit.test.ts`: **PASS** (9/9 tests passed)
- `npx tsx scripts/images/audit-images.ts`: **PASS** (718 images audited, JSON report written)
- `npx tsx scripts/images/migrate-to-imagekit.ts` (dry-run): **PASS** (144 eligible, 141 unique, 3.28% of 3 GB)
- Live Chrome ImageKit Dashboard check (`veyomint@gmail.com`): **BLOCKED** (Chrome remote debugging not enabled — `DevToolsActivePort` not found)
- Full Lighthouse / Core Web Vitals before-after: **NOT MEASURED** (production build + live ImageKit credentials not yet enabled)

## QA Scenarios (Hinglish)

### 1. Slow Internet Hero Carousel Loading
**Scenario:**
Jab user slow internet par `/services/technology`, `/services/creative`, `/academy`, ya `/store` open karta hai, tab primary hero image (slide 0) pehle load honi chahiye aur remaining carousel images ek saath download nahi honi chahiye.

**Expected Result:**
Sirf active slide aur next slide DOM mein mount hon, slide 0 ko `priority` + `fetchPriority="high"` mile, hero section blank na ho aur layout shift na ho.

**Actual Result:**
Code level par implemented (`MarketingHeroCarousel.tsx` aur `StoreLandingHero.tsx` mein `active || i === nextIndex` lazy-mounting). Live slow-network browser test: **NOT TESTED**.

---

### 2. ImageKit Unavailable / Disabled Fallback
**Scenario:**
Jab `NEXT_PUBLIC_IMAGEKIT_ENABLED="false"` ho ya ImageKit CDN error de (404 / 429 / network block), tab website ko smoothly local image ya SVG placeholder dikhana chahiye.

**Expected Result:**
Koi broken image icon nahi dikhna chahiye, infinite retry loop nahi hona chahiye, aur login/forms/navigation normal kaam karne chahiye.

**Actual Result:**
Unit tests mein verified (`buildOptimizedImageUrl` local fallback when disabled, `imageKitLoader` safety). Browser request-blocking test: **NOT TESTED**.

---

### 3. Admin Image Upload Security
**Scenario:**
Jab admin profile ya CMS image upload karta hai (`POST /api/admin/media`), tab SVG/video upload block hona chahiye aur ImageKit unconfigured hone par existing PostgreSQL `MediaAsset` fallback chalna chahiye.

**Expected Result:**
Sirf valid PNG/JPEG/WebP magic bytes accept hon, non-admin requests `401/403` se block hon, aur `IMAGEKIT_PRIVATE_KEY` kabhi client ko expose na ho.

**Actual Result:**
Unit test mein magic-byte detection aur private key isolation **PASS**. Authenticated end-to-end admin upload test: **NOT TESTED** (local ImageKit credentials pending).
