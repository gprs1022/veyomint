# 05 — UI/UX Consistency Audit

## Cross-screen comparison

| Dimension | S01 Dashboard | S02 Workspace | S03 Billing | S04 Profile | S05 Store acct | S06 Account | S07 Settings |
|-----------|---------------|---------------|-------------|-------------|----------------|-------------|--------------|
| Chrome | SiteHeader+Footer | Same | Same | AccountShell | StoreLayout | AccountShell | AccountShell |
| Max width | `max-w-7xl` | `max-w-7xl` | `max-w-5xl` | shell `max-w-6xl` | `max-w-5xl` | shell | shell |
| Page title style | Marketing-scale H1 | `text-3xl font-bold` | `text-3xl font-bold` | `text-2xl semibold` | `text-3xl font-bold` | AdminPageHeader | `text-2xl` |
| Primary CTA color | `accent-creative` | same | N/A | same | same | links | link to profile |
| Back link | — | ← My Courses | ← My Courses | — | — | — | — |

## Information hierarchy

- **Strong:** S02 separates communities → live schedule → interactive learning block.
- **Weak:** S01 repeats marketing tone (“Browse courses”) inside authenticated dashboard (A06).
- **Weak:** S07 settings are stubs while real security lives on S04 (G07).

## Reusable components (use, don’t rebuild)

| Component | Current use | Opportunity |
|-----------|-------------|-------------|
| `AccountShell` | `/account/*` | Optional wrapper for `/academy/billing` breadcrumb context |
| `AdminPageHeader` | Account overview | Student dashboard could align stat section |
| `AdminStatCard` | S01, admin | Account overview enrollment/purchase counts |
| `StudentProfileClient` | Profile security | Single import on settings if merged |
| `OptimizedImage` | S01 cards | Fix `alt` to course title |

## Duplicate / divergent patterns

| Issue | Evidence |
|-------|----------|
| Two profile save paths | `PATCH /api/account/profile` vs legacy `POST /api/academy/student` UPDATE_PROFILE in `StudentProfileClient` when not `securityOnly` |
| Orders vs downloads labels | Sidebar two items → one `/store/account` page |
| Academy profile route | Redirect only — good, but dashboard still links `/academy/profile` |

## Hardcoded / inconsistent tokens

- Dashboard uses `RollingText` + large `text-5xl` welcome; account uses `AdminPageHeader` — different density (B01, H15).
- Mixed uppercase tracking labels (`text-[11px]` mono) vs sentence case on account profile.

## Minimal enterprise recommendations (pending approval)

1. **P1:** Fix sidebar active state (`GAP-SB-003`) — one-line logic change, high UX win.
2. **P1:** Print stylesheet for billing (`GAP-SB-002`) — scoped CSS, no layout rebuild.
3. **P2:** Authenticated **tri-link** strip: Academy | Store | Account in `SiteHeader` when session exists.
4. **P2:** Unify max-width token for authenticated main (`--layout-auth-max`).
5. **P2:** Hide or merge Settings placeholders (`GAP-SB-007`).
6. **P2:** Dashboard course card `alt={course.title}` (`GAP-SB-014`).

## Decisions requiring product approval

| Decision | Options |
|----------|---------|
| Lesson completion | Keep manual checkboxes vs video progress (current = manual) |
| Billing documents | Per-row PDF vs improved print-only |
| Settings page | Remove, merge into profile, or implement notifications |
| Orders page | Separate order history UI vs rename sidebar to “Store purchases” |

No full redesign recommended — incremental fixes sufficient per evidence.