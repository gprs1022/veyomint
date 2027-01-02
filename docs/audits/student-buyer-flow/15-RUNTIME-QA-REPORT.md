# 15 — Student & Buyer Runtime QA Report (Browser Automation & Playwright)

**Date:** 2027-01-01  
**Mode:** Strictly QA-only (no application source code modified, no bugs fixed, no Phase 3 started, no real payments/passwords/sessions modified).  
**Target:** Local Next.js dev server (`http://localhost:3001`) backed by local PostgreSQL (`localhost:5432/veyomint`).  
**Tools used:**
- Antigravity Browser Automation subagent (unauthenticated public routes + visual QA + recordings)
- Playwright `1.66.1` with locally installed Chromium (`chromium_headless_shell-1255`) for authenticated S01–S07, print emulation + PDF export, responsive matrix (320–1440px), security probes, console/network capture, and DOM accessibility checks
- Vitest `3.2.7` baseline (`137/137` tests across `35` files)

**Evidence directory:** `docs/audits/student-buyer-flow/qa-evidence/`
- `runtime-qa-results.json`
- `s01-student-dashboard-1440.png`
- `s02-course-workspace-1440.png`
- `s03-billing-screen-1440.png`
- `s03-billing-print-emulated.png`
- `s03-billing-print-preview.pdf`
- `s04-account-profile-1440.png`
- `s05-store-account-1440.png`
- `s06-account-overview-1440.png`
- `s07-account-settings-1440.png`
- `s01-320px.png`, `s02-320px.png`, `s06-320px.png`

---

## 1. Executive Summary

| Area | Result | Notes |
|---|---|---|
| **Vitest baseline** | **PASS** | 35/35 files, 137/137 tests passed |
| **Phase 1: P1-01 (GAP-SB-001)** | **PASS** | Past `SCHEDULED` session (`2026-12-18`) excluded from Upcoming on S02; empty copy renders |
| **Phase 1: P1-02 / P1-04 (GAP-SB-002)** | **PASS w/ Defect** | Header, footer, backdrop, back link hidden & crisp white/dark print contrast; **NEW DEFECT: Privacy consent banner still prints in bottom-right** |
| **Phase 1: P1-05 / P1-06 (GAP-SB-003)** | **PASS** | Exactly 1 active `[aria-current="page"]` sidebar item on `/account`, `/account/profile`, `/account/settings` |
| **Phase 2 status** | **NOT IMPLEMENTED** | Confirmed at runtime: `/account/settings` still shows "Coming soon" cards; chrome differs across Academy / Store / Account; `/account/orders` & `/account/downloads` still redirect to `/store/account` |
| **Security gates (SEC-01..03)** | **PASS** | 5/5 unauth redirects to `/login?callbackUrl=...`; unauth download `401`; student → admin APIs `403`; buyer → enrolled workspace API `403` |
| **Responsive matrix (GAP-SB-017)** | **34/35 PASS, 1 FAIL** | **FAIL:** S05 (`/store/account`) overflows at **320px** (`scrollWidth: 352` vs `innerWidth: 320`) |
| **Console / Hydration / Network** | **ISSUES FOUND** | 1 React hydration mismatch error on S02; 3 dev-mode HMR 404s; 22 Next.js image/SVG warnings on `/academy` |
| **Accessibility** | **ISSUES FOUND** | S04 has **11/15** inputs missing `htmlFor`/`id` association; S02 has **2/8** support form inputs using placeholder-only (no label) |

---

## 2. Phase 1 Runtime Verification

| ID | Gap | Route / Account | Expected | Actual Runtime Evidence | Status |
|---|---|---|---|---|---|
| **P1-01** | GAP-SB-001 | `/academy/dashboard/2d-character-animation-fundamentals` (`student@veyomint.local`) | Past `SCHEDULED` session (`Orientation & Studio Pipeline Setup`, `2026-12-18T14:30:00Z`) excluded from Upcoming | Heading `Upcoming Regular Classes` renders `"No upcoming classes scheduled."` (`containsPastSessionTitle: false`) | **PASS** |
| **P1-02 / P1-04** | GAP-SB-002 | `/academy/billing` (`emulateMedia: "print"` + A4 PDF) | Hide header, footer, backdrop, back link; readable contrast | `headerDisplay: "none"`, `footerDisplay: "none"`, `backdropDisplay: "none"`, `backLinkDisplay: "none"`, `bodyBg/mainBg: rgb(255,255,255)`, `bodyColor/mainColor: rgb(16,16,16)`. **Defect:** Privacy & Analytics Preferences fixed banner still renders in print screenshot (`s03-billing-print-emulated.png`) | **PASS w/ Defect (NEW-QA-001)** |
| **P1-05** | GAP-SB-003 | `/account/profile` | Only `My profile` active | `activeNavCount: 1`, `activeNavLinks: ["My profile"]` (`aria-current="page"`) | **PASS** |
| **P1-06** | GAP-SB-003 | `/account` & `/account/settings` | Only exact route active | `/account` → `["Overview"]` (`1`); `/account/settings` → `["Settings"]` (`1`) | **PASS** |

---

## 3. New Defects Discovered During Runtime QA

| ID | Severity | Route / Screen | Finding | Evidence |
|---|---|---|---|---|
| **NEW-QA-001** | **Medium** | S03 `/academy/billing` (print mode) | The fixed **"Privacy & Analytics Preferences"** cookie/consent overlay **still prints** in the bottom-right corner on top of billing print output (`@media print` does not hide it). | `qa-evidence/s03-billing-print-emulated.png` |
| **NEW-QA-002** | **Medium** | S05 `/store/account` (320px) | Horizontal overflow at **320px** viewport: `scrollWidth: 352` vs `innerWidth: 320` (+32px overflow). All other 34/35 route×viewport checks passed with 0 overflow. | `qa-evidence/runtime-qa-results.json` (`responsiveMatrix`) |
| **NEW-QA-003** | **Medium** | S04 `/account/profile` (A11y) | **11 of 15** form inputs lack programmatic `htmlFor`+`id` / `aria-label` association (labels exist visually but are not linked to inputs for screen readers). | `qa-evidence/runtime-qa-results.json` (`routeAudits[S04]`) |
| **NEW-QA-004** | **Medium** | S02 `/academy/dashboard/[courseSlug]` (A11y) | **2 of 8** form inputs (in **Contact Academy Support**: Subject + Message) lack `<label>` / `aria-label` (placeholder-only). | `qa-evidence/runtime-qa-results.json` (`routeAudits[S02]`) + `s02-course-workspace-1440.png` |
| **NEW-QA-005** | **Medium** | S02 `/academy/dashboard/[courseSlug]` (Console) | **React hydration mismatch** console error captured on initial load (`"A tree hydrated but some attributes of the server rendered HTML didn't match the client properties..."`). | `qa-evidence/runtime-qa-results.json` (`consoleErrors[3]`) |
| **NEW-QA-006** | **Low** | Public `/store/shop` | Internal test product **`Razorpay Live Test Asset (₹1)`** is publicly listed first in the Store catalog. | Browser subagent report on `/store/shop` |
| **NEW-QA-007** | **Low** | Public `/academy` | Content consistency: hero mentions `"Meet Sandeep Singh"` while course card lists `Pradeep Singh (ToonAcharya)`; first `"What students say"` testimonial discusses a website project rather than an Academy course. | Browser subagent report on `/academy` |
| **NEW-QA-008** | **Low** | Public `/academy`, `/store/shop`, `/login` | Dev console warnings: Next.js `images.qualities` warnings for quality `78`/`80` and 16 SVG aspect-ratio warnings under `/marketing/.../tools/*.svg`. | Browser subagent report |

*Note on 3 network 404s recorded in `runtime-qa-results.json`:* All 3 were `/_next/static/webpack/*.webpack.hot-update.json` (Next.js dev-server HMR artifacts), **not** application API/asset failures.

---

## 4. Phase 2–4 State Confirmed at Runtime (Pending Implementation)

- **S01 (`/academy/dashboard`):** Still shows `Signed in as student@veyomint.local` (GAP-SB-013), `Browse courses` CTA (A06), empty `alt=""` on thumbnail (GAP-SB-014), and omits course progress % / next class (GAP-SB-012).
- **S02 (`/academy/dashboard/[courseSlug]`):** Still shows `Attendance: 0/0 marked sessions` (GAP-SB-005).
- **S04 (`/account/profile`):** Still has `2` password inputs with no confirmation field (`confirmField: false`) and no visibility toggle (GAP-SB-015).
- **S07 (`/account/settings`):** Still shows `"Coming soon"` cards for Notifications & Privacy and links to `/account/profile` for password (GAP-SB-006 / GAP-SB-007).
- **Redirects confirmed:**
  - `/academy/profile` → `/account/profile`
  - `/account/orders` → `/store/account`
  - `/account/downloads` → `/store/account`
- **Chrome parity (GAP-SB-009):** Confirmed visually across all 3 pillars — Academy uses global header/footer, Store uses Store header (`Veyomint Store` + promo bar + cart + `Shop`/`Hire team`) + footer, Account (`/account/profile`, `/account/settings`) renders `AccountShell` sidebar with **no** top global header and **no** footer.

---

## 5. Security & Authorization Runtime Checks

| Check | Result | Status |
|---|---|---|
| Unauth `/academy/dashboard` | Redirect → `/login?callbackUrl=%2Facademy%2Fdashboard` | **PASS** |
| Unauth `/account` | Redirect → `/login?callbackUrl=%2Faccount` | **PASS** |
| Unauth `/academy/billing` | Redirect → `/login?callbackUrl=%2Facademy%2Fbilling` | **PASS** |
| Unauth `/admin` | Redirect → `/login?callbackUrl=%2Fadmin` | **PASS** |
| Unauth `/account/profile` | Redirect → `/login?callbackUrl=%2Faccount%2Fprofile` | **PASS** |
| Unauth `GET /api/store/download/0000...0000` | `401` | **PASS** |
| Student `GET /api/super-admin/overview` | `403` | **PASS** |
| Student `GET /api/academy-admin/overview` | `403` | **PASS** |
| Buyer `GET /api/academy/courses/2d-character-animation-fundamentals/workspace` | `403` | **PASS** |

---

## 6. Responsive Viewport Matrix (GAP-SB-017)

Tested at **320px, 375px, 768px, 1024px, 1440px** across all 7 screens (S01–S07 = 35 checks):
- **34/35 passed** (`overflow: false`).
- **1/35 failed:** **S05 (`/store/account`) at 320px** (`scrollWidth: 352`, `innerWidth: 320`).

---

## 7. Items Still Not Tested / Blocked

- **Paid billing row print pagination (D11):** `student@veyomint.local` has `0` seeded `FeeInvoice` / `Order` rows, so multi-page table pagination on `/academy/billing` could not be exercised with populated rows.
- **Buyer license download execution (TC-M4):** `buyer@veyomint.local` has `0` owned licenses in the local DB (empty state rendered cleanly; `3` `AssetLicense` rows exist in DB for other users).
- **Live password change / session revocation / real payment:** Intentionally **SKIPPED** per strict QA safety rules.
- **Production (`veyomint.com`) & `npm run build`:** Not run in this QA-only pass.

---

## 8. Recommended Pre-Phase 3 Action Summary

1. **Fix `NEW-QA-001` (small):** Add `print:hidden` (or hide via `@media print`) on the Privacy & Analytics Preferences banner so billing print/PDF output is spotless.
2. **Fix `NEW-QA-002` (small):** Fix 320px horizontal overflow (+32px) on `/store/account`.
3. **Include `NEW-QA-003` & `NEW-QA-004` (a11y):** Wire explicit `id`/`htmlFor` on `AccountProfileClient` and `<label>` on the support form in `StudentWorkspaceInteractive`.
4. **Investigate `NEW-QA-005` (hydration):** Identify the exact attribute mismatch on `/academy/dashboard/[courseSlug]`.
5. **Proceed with Phase 2 approvals** (`TASK-P2-001`, `TASK-P2-002`, `TASK-P2-003`) before starting Phase 3.
