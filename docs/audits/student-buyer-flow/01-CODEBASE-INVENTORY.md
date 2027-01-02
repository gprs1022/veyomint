# 01 — Codebase Inventory (Student & Buyer)

Evidence paths are relative to repo root unless noted.

## Frontend stack

| Item | Location | Notes |
|------|----------|-------|
| Next.js App Router | `src/app/` | Server Components default; client at leaves |
| Version | `package.json` | `next@^15.3.0`, `react@^19.1.0` |
| Global styles / tokens | `src/app/globals.css`, `DESIGN.md` | Dark-only `data-theme="dark"` |
| Layout (public) | `src/app/(public)/layout.tsx` | Marketing pages |
| Layout (academy) | `src/app/academy/layout.tsx` | `SiteHeader` + `PageBackdrop` + `SiteFooter` |
| Layout (account) | `src/app/account/layout.tsx` | `AccountShell` wrapper only |
| Layout (store) | `src/app/store/layout.tsx` | `StoreLayoutClient` + footer |

## S01 — Student dashboard

| Artifact | Path |
|----------|------|
| Page | `src/app/academy/dashboard/page.tsx` |
| Data | `getStudentPortalOverview()` in `src/modules/academy/academy.repo.ts` (lines ~185–225) |
| Enrollments query | `getStudentEnrollments()` same file |
| Components | `AdminStatCard`, `OptimizedImage`, `RollingText` |
| Auth | `requireUser()`; unauthenticated → `/login?callbackUrl=/academy/dashboard` |

## S02 — Course workspace (enrolled)

| Artifact | Path |
|----------|------|
| Page | `src/app/academy/dashboard/[courseSlug]/page.tsx` |
| Loader | `getEnrolledCourseWorkspace(courseSlug)` — `academy.repo.ts` ~232–488 |
| Authorization | `requireEnrolledStudent(course.id)` before community/classes |
| Interactive UI | `src/components/academy/StudentWorkspaceInteractive.tsx` |
| Student API | `POST /api/academy/student` — `src/app/api/academy/student/route.ts` |
| Workspace API (if used) | `src/app/api/academy/courses/[slug]/workspace/route.ts` |

### Class sessions query (OBS-001)

```322:342:src/modules/academy/academy.repo.ts
    prisma.classSession.findMany({
      where: {
        courseId: course.id,
        isPublished: true,
        ...(activeBatch ? { OR: [{ batchId: activeBatch.id }, { batchId: null }] } : {}),
      },
      orderBy: { startsAt: "asc" },
      take: 100,
      select: { /* startsAt, status, meetingUrl, ... */ },
    }),
```

### Upcoming filter (page)

```64:67:src/app/academy/dashboard/[courseSlug]/page.tsx
  const upcomingSessions = classSessions.filter(
    (s) => s.status === "SCHEDULED" || s.status === "LIVE",
  );
  const pastSessions = classSessions.filter((s) => s.status === "COMPLETED");
```

## S03 — Fees & receipts

| Artifact | Path |
|----------|------|
| Page | `src/app/academy/billing/page.tsx` |
| Models | `FeeInvoice`, `Order` (Academy checkout) — `prisma/schema.prisma` |
| Print trigger | `src/components/academy/PrintReceiptButton.tsx` → `window.print()` |
| Auth | `requireUser()`; lists `feeInvoice` + `order` for `session.user.id` |

## S04 — Profile & security

| Artifact | Path |
|----------|------|
| Canonical page | `src/app/account/profile/page.tsx` |
| Academy alias | `src/app/academy/profile/page.tsx` → `redirect("/account/profile")` |
| UI | `src/components/account/AccountProfileClient.tsx` |
| Security block | `StudentProfileClient` with `securityOnly` — `src/components/academy/StudentProfileClient.tsx` |
| Profile API | `PATCH /api/account/profile` — `src/app/api/account/profile/route.ts` |
| Password / lesson / ticket API | `POST /api/academy/student` — actions in `src/modules/academy/academy-student.service.ts` (grep from route) |

## S05 — Downloads & licenses

| Artifact | Path |
|----------|------|
| Canonical page | `src/app/store/account/page.tsx` |
| Account alias | `src/app/account/downloads/page.tsx` → `redirect("/store/account")` |
| Data | `getBuyerStoreLicenses()` — `src/modules/store/store.repo.ts` |
| Download | `GET /api/store/download/[licenseId]` — ownership + revoke + quota |

## S06 — Account overview

| Artifact | Path |
|----------|------|
| Page | `src/app/account/page.tsx` |
| Shell | `src/components/account/AccountShell.tsx` |
| Visibility | `src/modules/account/account-marketplace-visibility.ts` |
| Capabilities | `listUserCapabilities()` — `src/modules/account/capabilities.repo.ts` |

### Sidebar active-state logic (OBS-006)

```50:52:src/components/account/AccountShell.tsx
  function navClass(href: string) {
    return activePath === href || activePath.startsWith(`${href}/`) ? NAV_ACTIVE : NAV_LINK;
  }
```

`/account` matches any `/account/*` child via `startsWith("/account/")` when href is `/account` — **incorrect for exact Overview**.

## S07 — Settings

| Artifact | Path |
|----------|------|
| Page | `src/app/account/settings/page.tsx` |
| Behavior | Links to profile for password; Notifications/Privacy “Coming soon” |

## Buyer orders

| Route | Behavior |
|-------|----------|
| `/account/orders` | `redirect("/store/account")` — `src/app/account/orders/page.tsx` |

## Authentication & sessions

| Concern | Location |
|---------|----------|
| Session validation | `src/lib/auth/session.ts` (`isActive`, `revokedAt`, `expiresAt`) |
| Login inactive block | `src/modules/auth/auth.service.ts` (~161) |
| Post-login routing | `src/lib/auth/post-login.ts` — `resolvePostLoginPath()` |
| Guards | `src/lib/auth/guards.ts` — `requireUser`, `requireEnrolledStudent`, staff roles |

## Authorization model (student / buyer)

| Role / capability | Meaning |
|-------------------|---------|
| `User.role` | `USER`, `ACADEMY_ADMIN`, `SUPER_ADMIN` (staff) |
| `User.customerRole` | `BUYER`, `STUDENT`, `BOTH` — routing preference + signup |
| `UserCapability` | `BUYER`, `STUDENT`, partner caps — nav/routing |
| `Enrollment.status` | `ACTIVE` required for course workspace |
| `AssetLicense` + `StoreOrder.status` | `PAID` + not revoked for download |

## Key API endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/academy/my-courses` | Student course list (API consumers) |
| POST | `/api/academy/student` | Profile/password/lesson/ticket actions |
| POST | `/api/academy/checkout` | Course payment create |
| POST | `/api/academy/checkout/verify` | Fulfillment |
| GET | `/api/store/download/[licenseId]` | Gated download |
| PATCH | `/api/account/profile` | Extended profile fields |
| PATCH | `/api/account/interests` | `customerRole` preference |

## Database models (student/buyer)

| Model | File | Relevance |
|-------|------|-----------|
| `User` | `schema.prisma` ~237 | Identity, `customerRole`, `isActive` |
| `Enrollment` | ~894 | Course access |
| `Order` | ~838 | Academy payment receipts |
| `FeeInvoice` | ~1038 | Manual/installment invoices (`orderId` optional) |
| `ClassSession` | grep schema | Live schedule |
| `LessonProgress` | schema | Manual completion |
| `AttendanceRecord` | schema | Attendance |
| `StoreOrder`, `AssetLicense` | ~1284+ | Store purchases |

## Existing automated tests

| File | Covers |
|------|--------|
| `tests/academy-workspace.test.ts` | Gating before community/classes; workspace payload |
| `tests/account-marketplace-visibility.test.ts` | Account nav visibility |
| `tests/post-login.test.ts` | `resolvePostLoginPath` |
| `tests/billing.test.ts` | Payment/webhook (not student UI) |
| `tests/store.test.ts` | Store domain |
| `e2e/smoke.spec.ts` | Public nav, unauth redirect `/academy/dashboard` |
| `scripts/qa-account-hub.mjs` | Account hub redirects |

## Shared / reusable components

| Component | Reuse |
|-----------|-------|
| `SiteHeader`, `SiteFooter` | Academy + public |
| `AccountShell`, `AccountMenu` | Account area + store header user menu |
| `AdminPageHeader`, `AdminStatCard` | Account overview + student dashboard |
| `OptimizedImage` | Course thumbnails |
| `StudentProfileClient` | Embedded in account profile |