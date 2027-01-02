# 12 — Enterprise UI/UX Specification (Minimal)

**Principles:** Dark theme, existing logo, course artwork, `#00d992` accent (tokens: `--accent-creative*`), Inter + JetBrains Mono. **No new business modules.**

## Shared authenticated workspace

### Navigation (GAP-SB-009)

When `session` exists, show compact strip:

| Link | Route | Active rule |
|------|-------|-------------|
| Academy | `/academy/dashboard` | prefix `/academy/dashboard` |
| Store | `/store/account` or `/store/shop` | store account + shop |
| My Account | `/account` | exact `/account` or `/account/*` per shell rules |

**Do not** remove public 7-item marketing nav on unauthenticated pages.

### Design tokens (reuse `globals.css`)

| Token use | Guidance |
|-----------|----------|
| Page width auth | Align to `--layout-max` target: `max-w-6xl` account, `max-w-7xl` academy learning, `max-w-5xl` billing/store hub |
| Section spacing | `mt-8` standard; dashboard marketing `mt-20` → reduce to `mt-12` on auth pages (B01) |
| Cards | `rounded-2xl`, `border-[var(--border-subtle)]`, `p-5`/`p-6` |
| Primary CTA | `bg-[var(--accent-creative)]` one per viewport |
| Secondary | border + `bg-[var(--bg-surface)]` |
| Muted text | `--text-secondary` / `--text-muted` |
| Status | `AdminStatusBadge` pattern where applicable |

### Loading / empty / error

Reuse: `academy/loading.tsx`, `academy/error.tsx`; add account skeleton only if approved. Empty: dashed border panel (dashboard enrollments pattern).

---

## S01 — Student dashboard

| Element | Spec |
|---------|------|
| Welcome | First name only; **no** email line (GAP-SB-013) |
| Stats | Enrolled / pending invoices / announcements — keep `AdminStatCard` |
| Quick actions | Fees, Profile, Store downloads — preserve |
| Course cards | Thumbnail + title link; progress chip when Phase 3 lands |
| Optional | Next class row (Phase 3) |
| Marketing | Demote or remove large “Browse courses” in hero (A06) |

---

## S02 — Course workspace

| Element | Spec |
|---------|------|
| Hierarchy | Communities → Upcoming/Recorded → Progress block |
| Upcoming | Time-filtered (Phase 1); status badge as secondary |
| Curriculum | Manual checkboxes — unchanged |
| Attendance | “No attendance recorded yet” when total 0 |
| Support | Existing ticket form + validation |

---

## S03 — Fees & receipts

| Element | Spec |
|---------|------|
| Sections | Fee Invoices (installments) vs Payment Receipts (checkout `Order`) |
| Copy | Short explainer GAP-SB-004 |
| Print | Scoped print CSS; per-row print Phase 4 optional |
| Screen | Unchanged dark theme |

---

## S04 — Profile & security

| Element | Spec |
|---------|------|
| Single page | Personal details + interests + security (`AccountProfileClient`) |
| Email | Read-only field |
| Password | Toggle + confirm (Phase 4) |
| Components | `AccountInterestsClient`, `StudentProfileClient` securityOnly |

---

## S05 — Store downloads

| Element | Spec |
|---------|------|
| List | Licenses with code, order #, download CTA |
| Empty | Existing centered CTA to shop |
| Link | To Academy dashboard |

---

## S06 — Account overview

| Element | Spec |
|---------|------|
| Header | `AdminPageHeader` + capability chips |
| Quick links | Store, Academy, Profile (+ application status if partner) |
| Sidebar | Fixed active rules Phase 1 |

---

## S07 — Settings

| Spec |
|------|
| **Phase 2:** Redirect to profile **or** single card “All settings live under Profile” — **no** Coming Soon |

---

## Responsive (GAP-SB-017)

Verify at 320, 375, 768, 1024, 1440px: no horizontal scroll; touch targets ≥44px on primary actions; tables stack on mobile (account shell column layout).

## Accessibility

- Form labels: keep explicit `<label>`.
- Focus: visible rings on interactive elements (existing Tailwind).
- I13: linked cards — verify with SR before adding redundant `alt`.
- `prefers-reduced-motion`: disable `RollingText` on dashboard when approved.