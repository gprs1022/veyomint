# Veyomint — Technical SEO Audit (`d:\veyomint`)

**Audited Codebase:** `d:\veyomint` (Next.js 15 App Router, TypeScript strict mode, PostgreSQL + Prisma)  
**Verified Live Property:** `sc-domain:veyomint.com` (`https://veyomint.com/sitemap.xml` submitted — `47` discovered URLs)

---

## 1. Current Baseline Assessment

### Verified Strengths
- **Server-Rendered Indexable HTML:** Marketing, studio, product, portfolio, team, and Academy catalog routes render cleanly on the server (`SSR` / `ISR 300s`).
- **Typography & Asset Optimization:** Variable fonts (`Outfit`, `Inter`, `JetBrains Mono`) load locally without external font-render blocking; `next.config.ts` enables `avif`/`webp` and strict security headers (`X-Content-Type-Options`, `X-Frame-Options`, `HSTS`).
- **WebGL / 3D Performance Protection:** Homepage 3D Three.js scene uses `next/dynamic(..., { ssr: false })`, `IntersectionObserver` pause, and static HTML hero text rendering first for fast LCP.
- **Canonical 308 Redirects:** Legacy paths (`/about/company`, `/technologies`, `/insights`, `/kagazgo-privacy.html`) already redirect via `308` in [next.config.ts](file:///d:/veyomint/next.config.ts).

---

## 2. Detailed Technical Gap Inventory

### A. Crawl Control & Indexing Protection (Priority 0)
1. **`src/app/robots.ts` Incomplete Disallow Rules:**
   - **Current:** Blocks only `/admin`, `/academy/dashboard`, `/academy/checkout`, `/api/`.
   - **Leak Risk:** New multi-role portals (`/super-admin`, `/academy-admin`), student account tabs (`/academy/billing`, `/academy/profile`), and auth pages (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`) are currently crawlable.
   - **Required Fix:** Update `robots.ts` disallow rules AND add explicit `<meta name="robots" content="noindex, nofollow">` (`robots: { index: false, follow: false }`) across all auth, dashboard, billing, profile, and admin layouts.
2. **Missing Custom 404 Page (`src/app/not-found.tsx`):**
   - Currently relies on Next.js default 404 fallback; needs a branded, accessible `not-found.tsx` with `noindex` metadata and helpful links.

### B. Canonical Tags, Open Graph & Twitter/X Cards (Priority 1)
1. **Zero Per-Page Canonical URLs:**
   - Root layout sets `metadataBase`, but inner pages (`/services/[slug]`, `/products/[slug]`, `/portfolio/[slug]`, `/blog/[slug]`, `/team/[slug]`, `/academy/courses/[slug]`, `/about`, `/contact`, `/team`) omit `alternates: { canonical }`.
   - Query-filtered views (`/portfolio/animation?discipline=...`, `/contact?studio=creative`) need self-referencing or clean base canonicals (`/portfolio/animation`, `/contact`) to prevent parameter duplicate indexing.
2. **Missing Per-Page Open Graph & Twitter/X Metadata:**
   - Detail pages return only `{ title, description }`. Shared links on LinkedIn, WhatsApp, and X lack page-specific preview images, `og:type` (`article`, `profile`, `website`), and `twitter.card = "summary_large_image"`.

### C. Structured Data (`JSON-LD`) Absence (Priority 1)
Codebase audit confirmed **`0` JSON-LD blocks** currently exist. Required typed schema generators (`src/lib/seo/schema.ts`):
- Global Root / Homepage: `Organization` (with official `sameAs`: Instagram & LinkedIn, founder `Pradeep Singh`), `WebSite`
- Verified Offices / Regional Hubs: `LocalBusiness` / `ProfessionalService` (address-verified only; `areaServed` otherwise)
- Services (`/services/[slug]`): `Service` + `BreadcrumbList`
- Products (`/products/[slug]`): `SoftwareApplication` + `FAQPage` (where product FAQs render visibly) + `BreadcrumbList`
- Creative Portfolio (`/portfolio/[slug]`): `CreativeWork` + `VideoObject` (when YouTube embed exists cleanly) + `BreadcrumbList`
- Team (`/team/[slug]`): `ProfilePage` + `Person` (with verified role, skills, `sameAs` social links) + `BreadcrumbList`
- Academy (`/academy/courses/[slug]`): `Course` (provider `Veyomint Academy`, price/currency offer) + `BreadcrumbList`
- Blog (`/blog/[slug]`): `BlogPosting` + `BreadcrumbList`
- Careers (`/careers/[slug]`): `JobPosting` (only when real active `PUBLISHED` jobs exist) + `BreadcrumbList`
- FAQs (`/faqs` & homepage visible FAQs): `FAQPage`

### D. Breadcrumbs, Legal Completeness & AI Crawler Aids (Priority 2)
- Build `<Breadcrumbs />` UI + `BreadcrumbList` JSON-LD for every detail route.
- Expand [privacy/page.tsx](file:///d:/veyomint/src/app/(public)/privacy/page.tsx) and launch `/terms` (`Terms of Service`).
- Add `public/llms.txt` as an experimental discovery summary linking cleanly to studios, products, team, and Academy.
