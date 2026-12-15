# 01 — Product & Domain Specification (`veyomint.com`)

## 1. Brand Positioning & Strategic Shift

- **Brand Name:** Veyomint
- **Primary Domain:** `https://veyomint.com`
- **Positioning:** Technology Company & Creator Studio
- **Founder:** Pradeep Singh (`gprspradeep`)
- **Core Narrative:** `Idea -> Product -> Story -> Growth` (`Technology × Creativity × Growth`)

### Why We Are Rebuilding Instead of Patching `gprstech`
The legacy `D:\gprstech` codebase is a static Vite SPA where all services, products, projects, and team members are hardcoded inside `src/content/*.ts`, resulting in:
- Mixed branding (`GPRS Tech` vs `Veyomint` across routes, emails, and metadata)
- Duplicate and placeholder team records
- Zero database persistence (contact inquiries, job applications, and content edits cannot be stored or managed dynamically)
- No authentication, payment processing, or Academy portal

`d:\veyomint` replaces that static prototype with a clean, database-driven **Next.js (App Router) + PostgreSQL** platform.

---

## 2. Information Architecture & Header Shell

### A. Main Header Navigation (Clean, Uncluttered)
The primary marketing header contains **exactly 7 top-level items** — clean, scannable, single-row on desktop, and free of auth/admin clutter:

| # | Label | Primary Route | Dropdown / Sub-navigation | Behavior & UX Rule |
| :- | :--- | :--- | :--- | :--- |
| 1 | **Home** | `/` | — | Active state indicator; brand logo also links to `/` |
| 2 | **Studios** | `/services` | • All Services (`/services`)<br>• Technology Studio (`/services/technology`)<br>• Creator Studio (`/services/creative`) | Top-level click opens `/services`; hover/click chevron opens Studio switcher |
| 3 | **Products** | `/products` | Dynamic quick-links to top `PUBLISHED` live apps/games (max 4) + `View All Products` | Direct link to `/products`; sub-items link to `/products/[slug]` |
| 4 | **Portfolio** | `/portfolio` | • All Work (`/portfolio`)<br>• Apps (`/portfolio/apps`)<br>• Websites (`/portfolio/websites`)<br>• Animation & Creative (`/portfolio/animation`) | Direct link to `/portfolio`; category routes share server filter logic |
| 5 | **Company** | `/about` | • About Veyomint (`/about`)<br>• Team (`/team`)<br>• Blog & Insights (`/blog`)<br>• Careers (`/careers`)<br>• FAQs (`/faqs`) | Groups non-sales corporate/editorial pages so header stays minimal |
| 6 | **Academy** | `/academy` | — *(No dropdown)* | **Single dedicated navigation link** opening the **Veyomint Academy** portal |
| 7 | **Start a Project** | `/contact` | — | Primary high-contrast conversion CTA button on the right |

### B. Utility Header & Portal Access (Zero Crowding)
Student and Admin links **never** crowd the 7-item marketing navigation bar. Instead, they live cleanly in:
1. **Slim Utility Bar / Compact Account Control** (top-right compact pill or slim utility strip above/beside the CTA):
   - **Signed Out:** `Sign In` (`/login`)
   - **Signed In (`STUDENT`):** `My Courses` (`/academy/dashboard`) + Account menu (`Profile`, `Sign Out`)
   - **Signed In (`ADMIN`):** `My Courses` (`/academy/dashboard`) + `Admin` (`/admin`) + `Sign Out`
2. **Academy Portal Contextual Sub-Nav** (rendered inside `/academy/**` layout):
   - `Course Catalog` (`/academy`) • `My Courses` (`/academy/dashboard`) • `Account / Sign In`

### C. Mobile Drawer & Accessibility Contract
- Responsive slide-over drawer triggered below `lg` (`1024px`) with focus trap, `Escape` key close, and focus restoration to the menu toggle.
- Expandable groups (**Studios**, **Products**, **Portfolio**, **Company**) use **separate** navigation link and expand-chevron controls so parent overview pages (`/services`, `/products`, `/portfolio`, `/about`) remain directly reachable on touch devices.
- Zero horizontal overflow verified at `360px`, `768px`, and `1440px`.

### D. Legacy URL Compatibility Redirects (`next.config.ts`)
Preserve any existing `gprstech` routes via permanent `301` redirects:
- `/about/company` -> `/about`
- `/about/team` -> `/team`
- `/technologies` -> `/services/technology#stack`
- `/insights`, `/insights/:slug` -> `/blog`, `/blog/:slug`

---

## 3. Deep Segment-by-Segment Functional Specification

Every public collection is stored in **PostgreSQL**, rendered via Next.js Server Components with cache tags, and managed dynamically in `/admin`.

### Segment 1: Home (`/`)
- **Goal:** Establish Veyomint's dual identity (**Technology Company & Creator Studio**) within 5 seconds and route visitors to **Services**, **Products**, **Portfolio**, **Academy**, or **Start a Project**.
- **Sections (in order):**
  1. **Hero:** Positioning statement (`Technology Company & Creator Studio`), core narrative (`Idea -> Product -> Story -> Growth`), primary CTA (`Start a Project` -> `/contact`), secondary CTA (`Explore Studios` -> `/services`).
  2. **Dual Studio Pillars:** Side-by-side cards for **Technology Studio** (`/services/technology`) and **Creator Studio** (`/services/creative`), dynamically pulling featured capabilities from `services`.
  3. **Live Products Strip:** Published apps/games from `products` (`Balloon Kingdom`, `Block Puzzle`, `Road Rush`, `KagazGo`) with platform badges and direct links to `/products/[slug]`.
  4. **Featured Work Showcase:** `featured = true` entries from `projects` with honest attribution badges (`Internal Project`, `Founder Project`, `Concept`).
  5. **Veyomint Academy Spotlight:** Concise callout highlighting live animation cohorts + community access, pulling up to 2 featured `PUBLISHED` courses from `courses` with `Explore Academy` -> `/academy`.
  6. **Execution Process (`01–06`) & Final CTA:** Discover -> Scope -> Design -> Build/Produce -> Refine -> Launch, closing with `/contact`.
- **Cache Tag:** `cms:home` (invalidated by updates to `site_settings`, `services`, `products`, `projects`, `courses`).

### Segment 2: Studios (`/services`, `/services/technology`, `/services/creative`, `/services/[slug]`)
- **Goal:** Turn visitor problems into scoped service inquiries with clear deliverables and zero vague fluff.
- **`/services` (Studios Hub):** Overview comparing **Technology Studio** vs **Creator Studio**, plus a combined "Product + Storytelling" engagement option and Studio FAQs (`faqs` where `scope = 'studio'`).
- **`/services/technology`:** Displays all `PUBLISHED` services where `studio = 'TECHNOLOGY'` (Mobile Apps, Websites & Web Apps, Custom Software, UI/UX Design, Practical AI & Automation, Maintenance), paired with verified tech stack and `apps`/`websites` portfolio links.
- **`/services/creative`:** Displays all `PUBLISHED` services where `studio = 'CREATIVE'` (2D Animation, 3D Animation, Motion Graphics, Video Editing), paired with `animation` showcase work (`ToonAcharya`).
- **`/services/[slug]`:** Dedicated service detail page showing:
  - Target audience & typical problem solved
  - Concrete deliverables checklist (`deliverables` JSONB)
  - Tools & technology stack (`tools_and_tech` JSONB)
  - Related portfolio projects
  - Context-aware CTA: `Start a Project for This Service` -> `/contact?studio=...&service=[slug]`
- **Cache Tag:** `cms:services`.

### Segment 3: Products (`/products`, `/products/[slug]`, `/products/[slug]/privacy`, `/products/[slug]/support`)
- **Goal:** Showcase Veyomint's owned software/mobile products while serving **mandatory Google Play Store compliance URLs**.
- **`/products`:** Filterable catalog (`All`, `Games`, `Utilities`, `Tools`) querying `products` where `status = 'PUBLISHED'`. Displays status pill (`Live`, `Beta`, `Coming Soon`), platform chips (`Android`, `iOS`, `Web`), tagline, and `View Product` CTA.
- **`/products/[slug]`:** Product landing page with icon, feature graphic, screenshot carousel, feature list, version & `lastUpdated`, Play Store / App Store / Web links, product FAQs, related products, and explicit footer/header tabs to **Privacy Policy** and **Support**.
- **`/products/[slug]/privacy`:** Stable compliance page rendered from `products.privacy_policy`:
  - Effective date & last reviewed date
  - Explicit data-collection disclosure (e.g., "Zero personal data collected" for `Balloon Kingdom` & `KagazGo`)
  - Third-party SDK disclosures (`AdMob`, `Google ML Kit`, `Google Play Services`) with links
  - Retention policy & step-by-step data deletion instructions
  - Conditional **COPPA / Children's Privacy** and **GDPR** sections
- **`/products/[slug]/support`:** Dedicated product help page rendering product FAQs, deletion/troubleshooting steps, support email (`support_email`), and an embedded **Product Support Form** that submits to `POST /api/inquiries` with `{ inquiryType: 'product_support', metadata: { productSlug, sourcePath } }`.
- **Cache Tag:** `cms:products`.

### Segment 4: Portfolio (`/portfolio`, `/portfolio/apps`, `/portfolio/websites`, `/portfolio/animation`, `/portfolio/[slug]`)
- **Goal:** Provide verifiable proof of engineering and animation craft with strict honest attribution.
- **`/portfolio` & Category Routes (`/portfolio/apps`, `/portfolio/websites`, `/portfolio/animation`):**
  - Filterable grid backed by `projects` (`status = 'PUBLISHED'`).
  - Category routes keep clean shareable SEO URLs while reusing one shared server query (`getPublishedProjects({ category })`).
  - Each card displays thumbnail, studio badge (`Technology` / `Creative`), attribution tag (`Internal Project`, `Founder Project`, `Concept or Experiment`, `Client Work`), headline, and tech tags.
- **`/portfolio/[slug]`:** Case study layout rendering `problemOrBrief`, `goalsAndScope`, `processAndDecisions`, `deliverables`, `challengesAndSolutions`, `outcome`, external links (`publicUrl`, `demoVideoUrl`), and conversion CTA (`/contact`).
- **Cache Tag:** `cms:projects`.

### Segment 5: Company (`/about`, `/team`, `/blog`, `/blog/[slug]`, `/careers`, `/careers/[slug]`, `/faqs`)
- **`/about`:** Veyomint mission, `Idea -> Product -> Story -> Growth` thesis, founder note, verified public channels, and Studio capabilities summary.
- **`/team`:** Clean directory from `team_members` (`PUBLISHED`) sorted by `sort_order`. Shows only real, verified people (`Pradeep Singh` initially — zero duplicate or placeholder bios) with capabilities and verified links.
- **`/blog` & `/blog/[slug]`:** Filterable editorial hub (`All`, `Articles`, `Tutorials`, `Project Breakdowns`) backed by `blog_posts` (`status = 'PUBLISHED'`), displaying reading time, tags, sanitized Markdown content, and structured `Article` JSON-LD metadata.
- **`/careers` & `/careers/[slug]`:** Lists `PUBLISHED` `job_postings` with department, location (`Remote`/`Hybrid`), and employment type. `/careers/[slug]` renders full role markdown and an application form (`POST /api/careers/[slug]/apply` -> `job_applications`). If no roles are open, renders an honest "No open positions right now — share your portfolio for future collaborations" empty state linking to `/contact`.
- **`/faqs`:** Searchable/scoped FAQ directory (`general`, `studio`, `academy`) with `FAQPage` JSON-LD.
- **Cache Tags:** `cms:team`, `cms:blog`, `cms:careers`, `cms:faqs`.

### Segment 6: Veyomint Academy (`/academy`, `/academy/courses/[slug]`, `/academy/checkout/[slug]`, `/academy/dashboard`, `/academy/dashboard/[courseSlug]`)
- **Entry:** Single `Academy` link in main header opens `/academy`.
- **Student Flow:**
  1. **Catalog (`/academy`):** Browse all `PUBLISHED` animation courses (title, level, thumbnail, price in INR/currency, duration, regular class schedule summary).
  2. **Course Detail (`/academy/courses/[slug]`):** Full curriculum (`course_modules` + `course_lessons`), instructor bio, clear summary of post-purchase unlocks (**WhatsApp Community**, **Telegram Community**, **Regular Live & Recorded Classes**), and dynamic CTA (`Enroll Now` vs `Go to Course Workspace` if already enrolled vs `Enrollment Closed` if `is_enrollment_open = false` or seats full).
  3. **Checkout (`/academy/checkout/[slug]`):** Integrated Sign Up / Sign In gate if unauthenticated -> idempotent server order creation (`POST /api/academy/checkout`) -> payment gateway checkout -> server-verified fulfillment (`fulfillPaidOrder()`).
  4. **Student Workspace (`/academy/dashboard` & `/academy/dashboard/[courseSlug]`):** Private, `no-store` workspace gated by `requireEnrolledStudent(courseId)`:
     - **WhatsApp Community** join button (from `course_community_links.whatsapp_invite_url`)
     - **Telegram Community** join button (from `course_community_links.telegram_invite_url`)
     - **Regular Classes:** Upcoming live schedule (`starts_at` formatted in student timezone + IST, status badge `SCHEDULED`/`LIVE`/`COMPLETED`, join link + passcode when published) and past class recordings + downloadable project resources.

### Segment 7: Start a Project (`/contact`)
- **Goal:** Primary agency conversion endpoint.
- **Behavior:**
  - Supports URL query prefill (`?studio=technology|creative`, `?service=[slug]`, `?inquiryType=...`).
  - Validated fields: `name`, `email`, `phone` (optional), `inquiryType`, `budgetTier`, `message`, plus hidden honeypot field.
  - Submits to `POST /api/inquiries` -> stored in `contact_inquiries` + `outbox_jobs` (`SEND_INQUIRY_ALERT`) -> renders confirmation card with reference ID and verified WhatsApp (`+91 74711 78742`) / email fallback.

---

## 4. Admin Panel (`/admin`)

Protected by `requireAdmin()` on every layout, Server Action, and `/api/admin/**` route:

1. **Overview Dashboard (`/admin`):** Revenue metrics, active student enrollments, recent orders, unread `NEW` inquiries, upcoming scheduled classes.
2. **Academy Management (`/admin/academy`):**
   - Courses CRUD, pricing (`price_minor`), `is_enrollment_open`, `max_seats`, modules & lessons
   - Community Links management + 1-click rotation tracking (`rotated_at`) for WhatsApp & Telegram invite URLs
   - Regular Class Sessions CRUD (`starts_at`, `platform`, `meeting_url`, `passcode`, `recording_url`, `resources_url`, `is_published`)
   - Orders & Enrollments table (filterable, manual grant/revoke with mandatory `revoked_reason` logged to `admin_audit_logs`)
3. **Website CMS (`/admin/cms`):**
   - Services, Products (including Privacy Policy & FAQs), Portfolio Projects, Blog Posts, Team Members, Careers & Job Applications, FAQs, Site Settings, and Contact Inquiries (`NEW -> IN_REVIEW -> REPLIED -> ARCHIVED`).
