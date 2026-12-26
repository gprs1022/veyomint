# 07 — Product Design & Product Engineering System (`veyomint.com`)

This specification defines the **Product Design (UX, Visual System, Accessibility, Conversion)** and **Product Engineering (RSC/Client Boundaries, URL State, UI States, Web Vitals)** architecture for every top-level navigation segment in `d:\veyomint`.

---

## 1. Visual Identity & Accessible Token System

> **Superseded (2026-12-22):** colours, type, radii and elevation now follow [DESIGN.md](../DESIGN.md) (VoltAgent; dark by default, light theme via the header toggle). The token table below is kept for history; `src/app/globals.css` holds the live values.

Derived from Veyomint's brand mark (`logo.png` / `banner.png`) and upgraded in Tailwind CSS (`src/app/globals.css` `@theme`) for **WCAG 2.1 AA contrast compliance**:

### A. Dual-Theme Surface & Semantic Tokens (Light & Dark Mode)
Veyomint supports **Dark Mode (default)** and **Light Mode** via CSS custom properties on `html[data-theme="dark"]` and `html[data-theme="light"]`, controlled by a zero-flash inline `<head>` script + accessible `ThemeToggle` in the utility header (`localStorage` key `veyomint-theme` + `prefers-color-scheme` fallback).

| Token | Dark Mode (`[data-theme="dark"]`) | Light Mode (`[data-theme="light"]`) | Purpose & WCAG AA Contrast Rule |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#070B14` | `#F8FAFC` | Primary page canvas |
| `--bg-elevated` | `#0B1120` | `#FFFFFF` | Header, footer, alternate bands |
| `--bg-surface` | `#0F172A` | `#FFFFFF` | Cards, drawers, panels (paired with `--border-subtle`) |
| `--bg-surface-hover` | `#162238` | `#F1F5F9` | Interactive card hover |
| `--bg-subtle` | `rgba(255,255,255,0.05)` | `rgba(15,23,42,0.04)` | Pills, code badges, subtle tags |
| `--text-primary` | `#F8FAFC` | `#0F172A` | Headings & primary copy (`>= 14:1`) |
| `--text-secondary` | `#CBD5E1` | `#334155` | Body copy & descriptions (`>= 9:1`) |
| `--text-muted` | `#94A3B8` | `#475569` | Captions, metadata (`>= 4.9:1` dark, `>= 6.5:1` light) |
| `--accent-tech` | `#00D4FF` | `#0284C7` | Technology Studio borders & highlights |
| `--accent-tech-ink` | `#67E8F9` | `#0369A1` | Technology text links & labels (`>= 5.5:1` in both themes) |
| `--accent-creative` | `#00E575` | `#00E575` | Primary CTA & Creator/Academy fill (paired with `#070B14` dark ink `> 10:1`) |
| `--accent-creative-ink` | `#6EE7B7` | `#047857` | Creator/Academy text labels (`>= 5.4:1` in both themes) |
| `--focus-ring` | `#38BDF8` | `#0284C7` | Keyboard `:focus-visible` outline (`2px solid`, `2px` offset) |

> **Rule:** Never hardcode `text-cyan-300`, `text-emerald-300`, or `bg-white/5` directly in shared components. Always use semantic tokens (`text-[var(--accent-tech-ink)]`, `text-[var(--accent-creative-ink)]`, `bg-[var(--bg-subtle)]`) so Light Mode and Dark Mode maintain identical contrast rigor.

### B. Typography & Layout Rhythm (`next/font/google`)
- **Display / Headings:** `Outfit` (`600`, `700`), tight tracking (`-0.02em`), fluid `clamp()` hero sizing (`clamp(2.25rem, 4vw, 3.75rem)`).
- **Body / UI:** `Inter` (`400`, `500`, `600`), body line-height `1.6`, prose max measure `68ch`.
- **Technical / Receipts / Slugs:** `JetBrains Mono` (`tabular-nums` for prices, order receipts `VEY-2026-00001`, and class countdowns).
- **Container Grid:** `max-w-7xl` (`1280px`) with `px-4 sm:px-6 lg:px-8` gutters and `8px` vertical spacing scale (`py-16 md:py-24` section cadence).

### C. Motion & Performance Discipline
- Animate **only** GPU-composited properties (`transform`, `opacity`). Never animate `width`, `height`, `top`, or `box-shadow` in loops.
- Transition durations: `150ms` hover/focus, `220ms` menus/drawers (`cubic-bezier(0.22, 1, 0.36, 1)`).
- Respect `@media (prefers-reduced-motion: reduce)` globally (`transition-duration: 0.01ms !important`).

---

## 2. Main Header & Portal Navigation Engineering

### A. Desktop Layout (`>= 1024px`, Height `72px`)
```text
┌───────────────────────────────────────────────────────────────────────────────┐
│ [Veyomint Logo]   Home  Studios▾  Products▾  Portfolio▾  Company▾  [● Academy] │
│                                        (Utility: Sign In / My Courses) [Start a Project] │
└───────────────────────────────────────────────────────────────────────────────┘
```
- **Left:** Veyomint logo mark + wordmark (`Link` to `/`).
- **Center (7 Primary Items, `whitespace-nowrap`, `gap-1`):**
  1. `Home` (`/`)
  2. `Studios` (`/services`) -> Dropdown: *All Studios*, *Technology Studio* (`/services/technology`), *Creator Studio* (`/services/creative`)
  3. `Products` (`/products`) -> Dropdown: Top 4 published live products + *View All Products*
  4. `Portfolio` (`/portfolio`) -> Dropdown: *All Work*, *Apps*, *Websites*, *Animation & Creative*
  5. `Company` (`/about`) -> Dropdown: *About*, *Team*, *Blog*, *Careers*, *FAQs*
  6. `Academy` (`/academy`) -> **Single dedicated link** styled with a subtle mint dot/pill (`border-emerald-400/30`), zero dropdown clutter.
- **Right (Conversion + Quiet Utility):**
  - Compact utility slot: `Sign In` (`/login`) when signed out; compact Account Pill (`My Courses` -> `/academy/dashboard`, plus `Admin` -> `/admin` if `role === 'ADMIN'`, and `Sign Out`) when signed in.
  - Primary CTA button: `Start a Project` (`/contact`) in high-contrast mint/white treatment.

### B. Pointer, Keyboard & Mobile Drawer Behavior
- **Intentional Hover + Click:** Desktop dropdowns use `120ms` open/close intent delay to prevent flicker, close on `Escape` or outside click, and support `ArrowDown` / `Tab` navigation.
- **Separate Link & Toggle on Touch (`< 1024px`):** Every expandable group renders `<Link href="/services">Studios</Link>` alongside a dedicated `44×44px` chevron button (`aria-expanded`) so tapping the label always navigates to the hub page while tapping the chevron expands sub-links.
- **Sticky Drawer Footer:** Mobile drawer pins `Start a Project` (`/contact`) and `My Courses / Sign In` cleanly at the bottom without pushing primary nav links off-screen.
- **Active Route Matching:** Uses `usePathname()` in a tiny `'use client'` `HeaderNav` island; server-rendered `SiteHeader` passes lightweight published product links (`slug`, `name`, `category`) and current session role/name from the server so there is zero client auth flicker.

---

## 3. Segment-by-Segment Product Design & Component Architecture

### Segment 1: Home (`/`) — *Reference-Inspired Dual-Studio Composition (`gprstech.netlify.app`)*
- **Design Problem:** Visitors must immediately grasp that Veyomint is **both** a Technology Company (apps/web/AI) and a Creator Studio (2D/3D animation/video) plus **Veyomint Academy**, with rich interactive discovery options and zero fake/inflated vanity proof.
- **Section Architecture (Adapted from `gprstech.netlify.app` without fake testimonials/metrics):**
  1. **Hero + Split Studio Composition Card:** Centered headline (*"We Build Digital Products & Create Content That Moves Brands."*), 3 actions (`Start a Project`, `Explore Our Work`, `Open Academy`), and a 3-column signature composition uniting a **Technology Studio code & mobile preview** (left), **Veyomint circular mark** (center), and **3D Animation Timeline** (right), anchored by a crisp capability strip.
  2. **Choose Your Path (Two Studios + Integrated 7-Step Pipeline):** Side-by-side Technology Studio & Creator Studio cards (from `services`) plus the `"Build the Product. Then Tell Its Story."` 7-step workflow (`Strategy -> UI/UX -> Engineering -> Launch -> Product Video -> Social Content -> Growth`).
  3. **Interactive Digital Ecosystem Explorer (`'use client'` leaf):** Clickable capability nodes (`Mobile Apps`, `Web Platforms`, `Backend & PostgreSQL`, `AI & Automation`, `3D Animation & CGI`, `Motion & Video`) showing live detail specs.
  4. **Filterable Selected Work + Owned Products:** Interactive category filter (`All`, `Apps`, `Web Platforms`, `Animation`) over PostgreSQL `projects` (Featured Case Study + cards) alongside live `products` (`Balloon Kingdom`, `Block Puzzle`, `Road Rush`, `KagazGo`).
  5. **Creative Studio Showcase + Capabilities Tabs (`Technology` vs `Creative`):** Visual cards backed by verified `public/images/image1-3.png` thumbnails and tabbed capability grid from PostgreSQL `services`.
  6. **AI & Automation + Business Goal Solutions + Interactive Tech Toolkit Tabs:** Practical AI architecture diagram (`Business Data -> RAG/LLM -> Agents -> API -> Apps`), goal-driven solution cards linking to `/contact?goal=...`, and tabbed stack (`Mobile`, `Web`, `Backend & DB`, `Creative Tools`).
  7. **6-Stage Process, Verified Founder Story, Veyomint Academy Spotlight, FAQ Accordion & Final CTA:** Uses verified `public/images/profile.png` for Pradeep Singh, live Academy courses from PostgreSQL `courses`, interactive FAQ accordion from PostgreSQL `faqs`, and final conversion card.
- **RSC / Client Split:** `src/app/(public)/page.tsx` is a Server Component querying tagged PostgreSQL collections (`cms:home`) and passing typed slices to focused `'use client'` interactive islands (`HomeHeroComposition`, `EcosystemExplorer`, `HomePortfolioFilter`, `CapabilitiesTabs`, `ToolkitTabs`, `FaqAccordion`).
- **Web Vitals Guard:** Hero visuals use explicit dimensions/aspect ratios (`CLS = 0`).

### Segment 2: Studios (`/services`, `/services/technology`, `/services/creative`, `/services/[slug]`)
- **Design Problem:** Buyers want to know *what problems you solve*, *exact deliverables*, and *how to scope a project* without reading marketing fluff.
- **UX Architecture:**
  - `/services`: Side-by-side comparison matrix (**Technology Studio** vs **Creator Studio** + **Integrated Product & Story Bundle**), followed by the 6-step Execution Process (`01 Discover -> 06 Launch`).
  - `/services/technology` & `/services/creative`: Dedicated studio landing pages with scannable 2-column capability cards (problem solved -> key deliverables -> tech/tools chips -> `View Details`).
  - `/services/[slug]`: Structured 2-column layout — Left (`65%`): Problem, Target Audience, Deliverables Checklist, Tools Stack, Related Projects; Right (`35%` sticky summary card): Typical engagement scope + direct CTA `Start a Project ->` linking to `/contact?studio={studio}&service={slug}`.
- **Empty/Error States:** If a studio has zero published services, show a direct consultation card linking to `/contact`. Unknown slugs trigger Next.js `notFound()`.

### Segment 3: Products (`/products`, `/products/[slug]`, `/products/[slug]/privacy`, `/products/[slug]/support`)
- **Design Problem:** Serves two distinct audiences: (1) end-users/parents evaluating apps like *Balloon Kingdom* & *KagazGo*, and (2) **Google Play Store reviewers** auditing privacy & support URLs.
- **UX & Component Engineering:**
  - `/products`: URL-synced category tabs (`?category=all|game|utility`) via lightweight `'use client'` filter bar (`useRouter` / `useSearchParams`) over server-rendered cards (`next/image` icons with `aspect-square`, platform pills, `Live` status badge).
  - `/products/[slug]`: Store-grade showcase (App Icon, Title, Tagline, Play Store badge, horizontal screenshot gallery with keyboard arrow support, feature grid, version/updated date, FAQs accordion, and prominent **Privacy Policy** & **App Support** links).
  - `/products/[slug]/privacy`: Distraction-free, high-readability legal layout (`max-w-3xl`), printable (`@media print` clean styling), displaying structured badges (`Zero Data Collected`, `100% Offline`, `COPPA Compliant`, `GDPR Compliant`), third-party SDK table, and exact data deletion steps.
  - `/products/[slug]/support`: Self-serve troubleshooting FAQs + embedded `'use client'` `ProductSupportForm` posting to `POST /api/inquiries` with hidden context (`inquiryType: 'product_support'`, `metadata: { productSlug }`) + optimistic submitting/success/error states.

### Segment 4: Portfolio (`/portfolio`, `/portfolio/apps`, `/portfolio/websites`, `/portfolio/animation`, `/portfolio/[slug]`)
- **Design Problem:** Showcase real engineering and animation work honestly without fake agency vanity metrics.
- **UX & Component Engineering:**
  - Shared `PortfolioGridView` Server Component serving `/portfolio`, `/portfolio/apps`, `/portfolio/websites`, and `/portfolio/animation` (clean path tabs so each category is bookmarkable and SEO-indexed).
  - Card anatomy: `16:9` cover image, Studio badge (`Technology` / `Creative`), **Honest Attribution Pill** (`Internal Project`, `Founder Project`, `Concept`, `Client Work`), title, 1-line outcome/headline, max 3 tech pills.
  - `/portfolio/[slug]`: Case study narrative (`Brief -> Goals -> Architecture/Process -> Challenges & Solutions -> Outcome`), responsive `16:9` media gallery, optional YouTube/demo video embed (lazy iframe facade to protect LCP), and bottom conversion CTA.

### Segment 5: Company (`/about`, `/team`, `/blog`, `/blog/[slug]`, `/careers`, `/careers/[slug]`, `/faqs`)
- **Design Problem:** Build trust through transparency (real founder story, honest team list, technical writing, real hiring status).
- **UX & Component Engineering:**
  - `/about`: Narrative story (`Idea -> Product -> Story -> Growth`), verified channels, and Studio overview.
  - `/team`: Clean profile cards for verified members (`Pradeep Singh`), capabilities tags, and key contributions — zero inflated fake employee rosters.
  - `/blog` & `/blog/[slug]`: Category filter pills (`All`, `Articles`, `Tutorials`, `Breakdowns`), cursor/page pagination, sanitized Markdown/MDX rendering with syntax-highlighted code blocks, auto-generated sticky Table of Contents on desktop (`>= 1280px`), and `reading_time_minutes`.
  - `/careers` & `/careers/[slug]`: Role cards -> Role detail + `'use client'` `JobApplicationForm` (inline validation, duplicate email `409` friendly message, loading spinner, confirmation state). Honest "Open Network" fallback when `0` roles are open.

### Segment 6: Veyomint Academy (`/academy/**`) — *Frictionless Course-to-Community Flow*
- **Design Problem:** Students clicking the single `Academy` nav link want a crystal-clear, trustworthy path from discovering an animation course to joining live classes and WhatsApp/Telegram groups.
- **Contextual Portal Header:** Inside `/academy/**`, render a clean secondary bar (`Catalog` | `My Courses` | `Account`) with active tab underline.
- **Pages & Component Engineering:**
  1. **`/academy` (Course Catalog):** Hero explaining Veyomint Academy (live animation mentorship + WhatsApp/Telegram peer community + regular classes & replays) -> clean course cards (`16:9` thumbnail, level badge, duration, weekly schedule summary, formatted price `₹...`, `View Course` CTA).
  2. **`/academy/courses/[slug]` (Course Detail):**
     - Left (`65%`): Overview, expandable curriculum (`course_modules` -> `course_lessons`, highlighting free preview topics), instructor card (`Pradeep Singh / ToonAcharya`), and "What Unlock Includes" bento (WhatsApp Group + Telegram Channel + Live Interactive Classes + Class Replays).
     - Right (`35%` sticky enrollment card): Price, next batch schedule, remaining seats (if `max_seats` set), and state-aware CTA:
       - Already enrolled (`ACTIVE`) -> `Open Course Workspace` (`/academy/dashboard/[slug]`)
       - Closed (`!is_enrollment_open` or full) -> `Enrollment Closed` disabled state + inquiry link
       - Available -> `Enroll & Unlock Access` (`/academy/checkout/[slug]`)
  3. **`/academy/checkout/[slug]` (Low-Friction Checkout):**
     - **Step 1 (Inline Auth if signed out):** Clean 2-tab `Create Student Account` / `Sign In` card directly inside the checkout flow (zero jarring redirect loops).
     - **Step 2 (Order Summary & Pay):** Displays snapshot price, currency, receipt preview, and `Pay Securely` trigger (`idempotencyKey` generated per checkout session). Handles loading, payment modal cancel/retry, and instant redirect upon `/api/academy/checkout/verify` success.
  4. **`/academy/dashboard` & `/academy/dashboard/[courseSlug]` (Student Workspace):**
     - Top priority **Community Access Strip:** High-clarity **Join WhatsApp Community** card and **Join Telegram Community** card (rendered strictly from server-verified `ACTIVE` enrollment).
     - **Regular Classes Timeline:** Split cleanly into **Next Live Class** hero card (date/time in user's local timezone + IST, countdown/LIVE badge, `Join Live Class` button + copyable passcode when published) and **Upcoming Schedule & Past Recordings** list (replay link + downloadable Blender/AE project files).
     - **Empty States:** Helpful message if a newly created course doesn't have its next session scheduled yet ("Schedule coming soon — join the WhatsApp/Telegram community for batch updates").

### Segment 7: Start a Project (`/contact`)
- **Design Problem:** Maximize qualified project inquiries while blocking spam and capturing structured requirements.
- **UX & Component Engineering:**
  - Two-column desktop layout:
    - Left (`60%`): `'use client'` `ProjectInquiryForm` reading `?studio=`, `?service=`, `?inquiryType=` from URL params to pre-select options cleanly; progressive fields (`Name`, `Email`, `Phone (Optional)`, `Project Type`, `Budget Tier`, `Project Brief`, hidden honeypot); inline Zod field errors + submit state + confirmation receipt card with inquiry ID.
    - Right (`40%`): Direct verified channels (`WhatsApp +91 74711 78742`, `Email`, response time expectation `Within 24–48 business hours`) and quick links to Portfolio & Academy.

---

## 4. Universal UI State & Quality Checklist (Every Page)

Before any segment page ships, verify all 5 states exist and pass `360px` / `768px` / `1440px` checks:
1. **Loading:** Route-level `loading.tsx` skeletons matching card aspect ratios (`CLS = 0`).
2. **Empty:** Honest, helpful fallback CTA (never fake placeholder rows).
3. **Populated:** Balanced card text truncation (`line-clamp-2`/`3`), `tabular-nums` prices/dates, crisp `next/image` `sizes`.
4. **Validation & Error:** Inline accessible field errors (`aria-describedby`) + recoverable `error.tsx` boundary with retry action.
5. **Auth / Gated:** Unauthenticated or unenrolled visitors see clean lock/enroll prompts; zero gated URLs leaked in SSR HTML.
