# 02 — Current User Flows

## Student flow

```mermaid
flowchart LR
  subgraph auth [Auth]
    L[Login / Google]
    L --> PL[resolvePostLoginPath]
  end
  PL -->|STUDENT or enrollments| D["/academy/dashboard S01"]
  D --> W["/academy/dashboard/slug S02"]
  W --> Lsn[Lesson toggle POST /api/academy/student]
  D --> B["/academy/billing S03"]
  D --> P["/account/profile S04"]
  P --> Set["/account/settings S07"]
  W -->|WhatsApp/Telegram| Ext[External invite URLs]
  W -->|Join Live| Meet[meetingUrl if enrolled]
```

| Step | Route | Component / API | Auth | Loading | Empty | Error |
|------|-------|-----------------|------|---------|-------|-------|
| Sign in | `/login` | `AuthForms` | — | client | — | rate limit |
| Post-login | — | `resolvePostLoginPath` | session | — | — | — |
| Dashboard | `/academy/dashboard` | `page.tsx` + `getStudentPortalOverview` | `requireUser` | none dedicated | no enrollments card | redirect login |
| Course | `/academy/dashboard/[slug]` | `getEnrolledCourseWorkspace` | `requireEnrolledStudent` | none | upcoming empty copy | 403→course marketing |
| Billing | `/academy/billing` | Prisma invoices + orders | `requireUser` | none | per-section empty | redirect login |
| Profile | `/account/profile` | `AccountProfileClient` | `requireUser` | — | — | API messages |
| Settings | `/account/settings` | static cards | `requireUser` | — | — | — |

**Inconsistency:** Dashboard quick link “Profile & security” → `/academy/profile` redirects to `/account/profile` (extra hop).

**Missing step (product):** No “Continue learning” deep link on dashboard (B10/B11) — only course cards.

## Buyer flow

```mermaid
flowchart LR
  L[Login] --> PL[resolvePostLoginPath]
  PL -->|BUYER licenses only| SA["/store/account S05"]
  PL -->|BUYER interest| Store["/store shop"]
  SA --> DL["GET /api/store/download/licenseId"]
  Store --> Cart --> Checkout --> SA
```

| Step | Route | Data | Auth |
|------|-------|------|------|
| Store browse | `/store/shop` | `store.repo` | public |
| Account hub | `/store/account` | `getBuyerStoreLicenses` | `requireUser` |
| Downloads alias | `/account/downloads` | **redirect** → store account | same |
| Orders alias | `/account/orders` | **redirect** → store account | same |

**Duplicated expectation:** Account sidebar says “My orders” but lands on combined downloads hub (`GAP-SB-010`).

## Combined student + buyer

```mermaid
flowchart TB
  L[Login] --> PL[resolvePostLoginPath]
  PL -->|both licenses and enrollments| AC["/account S06"]
  PL -->|both| D["/academy/dashboard"]
  PL -->|both| SA["/store/account"]
  AC --> D
  AC --> SA
  AC --> P["/account/profile"]
```

`resolvePostLoginPath` (`src/lib/auth/post-login.ts`):

- Both active licenses **and** enrollments → `/account`.
- Licenses only → `/store/account`.
- Enrollments only → `/academy/dashboard`.
- `customerRole` BUYER/STUDENT/BOTH influences default when no purchases.

## Navigation between pillars

| From | To | Mechanism |
|------|-----|-----------|
| Academy header | Account menu | `SiteHeader` + `AccountMenu` (when session) |
| Store layout | Academy link on `/store/account` | inline `Link` to `/academy/dashboard` |
| Account overview | Academy / Store quick links | `/account/page.tsx` `BASE_QUICK_LINKS` |
| Student dashboard | Store downloads | quick link `/store/account` |

**Gap:** No single “switcher” component; consistency depends on per-page links (`GAP-SB-009`).

## Blocked / broken steps (evidence)

| Issue | Type | Evidence |
|-------|------|----------|
| Past class in “Upcoming” | **Confirmed logic bug** | Status-only filter, no `startsAt` vs now — `GAP-SB-001` |
| Overview + Profile both active | **Confirmed UI bug** | `AccountShell.navClass` — `GAP-SB-003` |
| Print includes site chrome | **Missing print CSS** | only `print:hidden` on button — `GAP-SB-002` |

## OBS investigation summary

| OBS | Verdict | Gap |
|-----|---------|-----|
| OBS-001 Past class upcoming | **BUG CONFIRMED** (code) | GAP-SB-001 |
| OBS-002–005 Print | **PARTIAL** — no print stylesheet | GAP-SB-002 |
| OBS-006 Dual nav active | **BUG CONFIRMED** | GAP-SB-003 |
| OBS-007 Invoice vs receipts | **Expected** separate `FeeInvoice` vs `Order` | GAP-SB-004 (UX clarity only) |
| OBS-008 Attendance 0/0 | **Empty data** when no records; denominator = records not sessions | GAP-SB-005 |
| OBS-009 Settings duplication | **By design** redirect to profile | GAP-SB-006 |
| OBS-010 Coming soon | **Intentional placeholders** | GAP-SB-007 |
| OBS-011 Lesson checkboxes | **Manual** `TOGGLE_LESSON` API | — (requirement met) |
| OBS-012 Layout inconsistency | **Confirmed** Academy vs Account chrome | GAP-SB-009 |