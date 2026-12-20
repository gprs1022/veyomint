# 10. Complete Frontend Architecture & User Flows

This document maps **all 59 frontend routes (`page.tsx`)**, UI component directories, theme/responsive conventions, and end-to-end **user flows** across **`veyomint.com`** and **`store.veyomint.com`**.

---

## 1. Hostname Routing & Entry Shell

Handled by [src/middleware.ts](file:///d:/veyomint/src/middleware.ts):

- **Main Domain (`veyomint.com` / `localhost:3000`):** Serves public marketing pages, Auth, Academy, Store (`/store/*`), and Admin portals.
- **Store Subdomain (`store.veyomint.com` / `store.localhost:3000`):**
  - Rewrites `/` → `/store` and `/{path}` → `/store/{path}`.
  - Passes through shared routes unchanged (`STORE_PASSTHROUGH_PREFIXES`): `/store`, `/api`, `/_next`, `/login`, `/register`, `/creative`, `/academy`, `/services`, `/contact`.
- **Protected Page Redirects:** Missing `veyomint_session` cookie redirects cleanly (`307`) to `/login?callbackUrl=<encoded-path>` with `Cache-Control: no-store, private` and `X-Robots-Tag: noindex, nofollow`.
- **No-Index Enforcement:** Auth, checkout, billing, profile, admin, cart, and store account routes emit `X-Robots-Tag: noindex, nofollow`.

---

## 2. Complete Route Inventory (59 Pages)

### A. Public Marketing & SEO (`src/app/(public)/` — 27 pages)
| Route | Purpose |
| --- | --- |
| `/` | Homepage with interactive Three.js 3D Hero (`Hero3DCanvas`), ecosystem tabs, products, creative showcase, team, FAQs |
| `/about`, `/privacy`, `/terms`, `/faqs` | Company story, legal policies, filterable FAQs |
| `/services`, `/services/technology`, `/services/creative`, `/services/[slug]` | Studio hubs, Technology Studio (`+91 74711 78742`), Creator Studio (`+91 88158 28455` + `Browse Asset Store` CTA) |
| `/products`, `/products/[slug]`, `/products/[slug]/privacy`, `/products/[slug]/support` | Shipped apps/games catalog, Play Store compliance privacy policies, direct product support forms |
| `/portfolio`, `/portfolio/apps`, `/portfolio/websites`, `/portfolio/animation`, `/portfolio/[slug]` | Categorized portfolio & case studies (YouTube embeds, storyboards, character sheets) |
| `/team`, `/team/[slug]` | Dynamic employee & engineer profiles |
| `/blog`, `/blog/[slug]` | SEO blog hub & XSS-safe Markdown articles (`MarkdownContent` with `<ol>`, `<ul>`, `<code>`, `<pre>`) |
| `/careers`, `/careers/[slug]` | Open roles & `JobApplicationForm` |
| `/locations`, `/locations/[slug]` | Regional SEO hubs (Delhi NCR, Noida, Gurugram, MP, etc.) |
| `/contact` | Project inquiry form with `?studio=` / `?service=` / `?inquiryType=` prefill (`noindex, follow` when filtered) |

### B. Authentication (`src/app/(public)/` — 5 pages)
| Route | Purpose |
| --- | --- |
| `/register` | Account creation (triggers email verification via Resend outbox) |
| `/login` | Password sign-in, `EMAIL_NOT_VERIFIED` resend alert, Store-aware copy when `callbackUrl` starts with `/store` |
| `/verify-email` | Token verification (`?token=...`) + manual resend form |
| `/forgot-password` | Anti-enumeration password reset email request |
| `/reset-password` | Single-use password reset form + recovery links when token is missing |

### C. Veyomint Academy (`src/app/academy/` — 7 pages + verify)
| Route | Purpose |
| --- | --- |
| `/academy` | Course catalog |
| `/academy/courses/[slug]` | Syllabus, pricing, seats remaining, enrolled workspace shortcut |
| `/academy/checkout/[slug]` | Inline Register/Login gate, `seatsFull` check, Razorpay checkout (`CheckoutClient`) |
| `/academy/dashboard` | Student hub (assigned academy, enrolled courses/batches, announcements, `My Store Downloads` link) |
| `/academy/dashboard/[courseSlug]` | Course workspace (WhatsApp/Telegram invites, live/recorded classes, lessons, materials, assignments, assessments, attendance, certificate, support ticket) |
| `/academy/billing` | Fee invoices, payment receipts & `PrintReceiptButton` (`Print / Save PDF`) |
| `/academy/profile` | Profile update & password change (revokes other sessions) |
| `/certificates/verify/[code]` | Public certificate verification page |

### D. Creative Store (`src/app/store/` — 12 pages)
| Route | Purpose |
| --- | --- |
| `/store` | Storefront home (promo coupon banner, hero, category counts, featured assets, talent/rate cards) |
| `/store/shop` | Filterable catalog (search, category pills preserving `?q=`/`?sort=`, auto-submit `ShopSortSelect`, mobile swipe pills) |
| `/store/shop/[slug]` | Product detail page (`object-contain` for character sheets, specs, bilingual EN+HI license box, `AddToCartButton`) |
| `/store/cart` | Full cart page (persisted in `localStorage`) |
| `/store/checkout` | Inline **Create Account / Sign In gate** (cart preserved), prefilled user name/email, non-stackable coupon pill + `Remove` button, Razorpay checkout |
| `/store/account` | Protected buyer portal (`My Downloads & Licenses`, quota counter, download proxy links, `My Academy Courses` link) |
| `/store/verify-license` | Public 16-char license verifier (masked buyer name) + 4-step YouTube copyright dispute guide & copy button |
| `/store/voice-artists`, `/store/voice-artists/apply` | Voice-over roster & dedicated application form |
| `/store/script-writers`, `/store/script-writers/apply` | Script writer roster & dedicated application form |
| `/store/services` | Transparent creative production rate card |

### E. Multi-Role Admin Portals (7 pages)
| Route | Role Required | Purpose |
| --- | --- | --- |
| `/super-admin` | `SUPER_ADMIN` | Platform overview, Academies, Academy Admins, Announcements, Security/Audit logs |
| `/super-admin/seo` | `SUPER_ADMIN` | SEO health warnings, entity metadata overrides, Locations, Redirects |
| `/academy-admin` | `ACADEMY_ADMIN` or `SUPER_ADMIN` | Tenant-scoped academy operations (Students, Batches, Teachers, Classes, Materials, Assignments, Fees, Tickets, Certificates, CSV Export) |
| `/admin` | `ADMIN` / `SUPER_ADMIN` | Operations overview (revenue, enrollments, inquiries, upcoming classes, dead outbox jobs) |
| `/admin/academy` | `ADMIN` / `SUPER_ADMIN` | Legacy course/class/community/enrollment manager |
| `/admin/cms` | `ADMIN` / `SUPER_ADMIN` | CMS manager (Inquiries, Services, Products, Portfolio, Blog, Team, Careers, FAQs, Site Settings) |
| `/admin/store` | `SUPER_ADMIN` | Store Manager (Assets, Coupons, Licenses revoke/restore, Voice Artists, Script Writers) |

---

## 3. Component Directory Map (`src/components/`)

- **`layout/`:** `SiteHeader`, `HeaderNav` (desktop dropdowns incl. `Studios → Creative Store`, mobile drawer), `SiteFooter` (dual studio phones), `ThemeToggle`, `SocialLinks`, `AdminSidebarControls` (Sign Out + Theme Toggle shared across all 3 admin sidebars).
- **`home/`:** `HeroSection`, `Hero3DCanvas` (transparent WebGL canvas `alpha: true`, balanced ambient/hemisphere/directional lighting), `HomepageShowcases`.
- **`auth/`:** `AuthForms` (`LoginForm`, `RegisterForm`, `VerifyEmailView`, `ForgotPasswordForm`, `ResetPasswordForm`) with context-aware Store vs Academy copy.
- **`cms/`:** `MarkdownContent` (XSS-safe parser supporting headings, `<ul>`, `<ol>`, `<code>`, `<pre>`, links), `ContactForm`, `JobApplicationForm`, `CreativeCharacterVault`.
- **`academy/`:** `CheckoutClient`, `StudentWorkspaceInteractive`, `AcademyAdminPortalClient`, `SuperAdminPortalClient`, `SuperAdminSeoClient`, `PrintReceiptButton`.
- **`store/`:** `StoreCartProvider` (Context + `localStorage` + Slide-Over Drawer + Toast), `StoreShell` (`StoreHeader` w/ mobile hamburger drawer + `StoreFooter` w/ `+91 88158 28455`), `StoreAssetCard` (`object-contain` for character rigs/bundles), `AddToCartButton`, `ShopSortSelect`, `StoreCheckoutClient`, `CreatorApplicationForm`, `AdminStoreClient`.
- **`seo/`:** `Breadcrumbs`, `JsonLd`.

---

## 4. Core User Flows

### Flow 1 — Registration → Email Verification → Login
```mermaid
flowchart LR
  A["/register"] -->|POST /api/auth/register 201| B["OutboxJob: SEND_EMAIL_VERIFICATION"]
  B -->|Resend API noreply@veyomint.com| C["User Gmail Primary Inbox"]
  C -->|Click link| D["/verify-email?token=..."]
  D -->|POST /api/auth/verify-email 200| E["emailVerifiedAt stamped"]
  E --> F["/login?verified=1"]
  F -->|POST /api/auth/login 200| G["veyomint_session cookie → Dashboard"]
```

### Flow 2 — Creative Store Buyer Flow (`store.veyomint.com`)
```mermaid
flowchart LR
  A["veyomint.com Studios → Creative Store"] --> B["/store/shop (Search/Filter/Sort)"]
  B --> C["/store/shop/slug → Add to Cart"]
  C --> D["Slide-Over Cart Drawer (localStorage)"]
  D --> E["/store/checkout"]
  E -->|Not Logged In| F["Inline Create Account / Sign In"]
  F --> E
  E -->|Apply 1 Coupon + Razorpay Pay| G["POST /api/store/checkout/verify"]
  G --> H["License Key Generated (XXXX-XXXX-XXXX-XXXX)"]
  H --> I["/store/account → Download Proxy (Quota Enforced)"]
  H --> J["/store/verify-license (Public YouTube Dispute Proof)"]
```

### Flow 3 — Creator Onboarding (`Voice Artists` / `Script Writers`)
1. Visitor opens `/store/voice-artists` or `/store/script-writers` → clicks **Apply**.
2. Fills dedicated form (`/store/voice-artists/apply` or `/store/script-writers/apply`).
3. `POST /api/store/creators/apply` validates via Zod, checks honeypot & rate limit, saves to `contact_inquiries`, and queues admin email alert in `outbox_jobs`.
4. Super Admin reviews submission inside `/admin/cms` Inquiries and publishes verified profile via `/admin/store` (`POST /api/admin/store`).

---

## 5. Design Tokens & Theme System

Defined in [src/app/globals.css](file:///d:/veyomint/src/app/globals.css):
- Theme attribute: `<html data-theme="dark" | "light">`, persisted in `localStorage["veyomint-theme"]` and synced across tabs.
- Always use semantic CSS variables instead of hardcoded dark-only Tailwind colors:
  - Surfaces: `--bg-canvas`, `--bg-elevated`, `--bg-surface`, `--bg-surface-hover`, `--bg-code`
  - Text: `--text-primary`, `--text-secondary`, `--text-muted`, `--text-inverse`
  - Accents: `--accent-tech`, `--accent-tech-ink`, `--accent-tech-bg`, `--accent-creative`, `--accent-creative-ink`, `--accent-creative-bg`
  - Borders: `--border-subtle`, `--border-medium`, `--border-tech`, `--border-creative`
