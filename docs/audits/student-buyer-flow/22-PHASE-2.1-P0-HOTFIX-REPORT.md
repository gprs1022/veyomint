# 22 — Phase 2.1 P0 Hotfix Report (Next.js compilation)

**Date:** 2027-01-01  
**Scope:** P0 only — `next/dynamic` + `ssr: false` in App Router Server Component. No Phase 3/4.

---

## Confirmed compilation error

```
ssr: false is not allowed with next/dynamic in Server Components.
Please move it into a Client Component.
```

**Location (pre-fix):** `src/app/academy/dashboard/[courseSlug]/page.tsx` — `dynamic(..., { ssr: false })` inlined on the server page after Phase 2.1 hydration workaround.

**Impact:** `/academy/dashboard/[courseSlug]` failed Next.js compilation; course workspace HTTP 500 / timeouts; dev overlay blocked QA.

---

## Verified root cause

Next.js 15 App Router **forbids** `ssr: false` on `next/dynamic` inside a **Server Component**. Phase 2.1 placed that dynamic import on the async server page to defer `StudentWorkspaceInteractive` SSR; TypeScript/ESLint/Vitest do not enforce this build-time rule.

The original hydration mismatch (nested `<main>`, heavy client subtree) was **not** re-proven fixed at the SSR layer in this pass.

---

## Implementation approach

**CLIENT-ONLY WORKAROUND (compilation-safe):** dedicated client boundary wrapper; server page unchanged for auth + data.

| Layer | Responsibility |
|--------|----------------|
| `page.tsx` (Server) | `getEnrolledCourseWorkspace`, redirects, static workspace sections, serializable props to loader |
| `StudentWorkspaceInteractiveLoader.tsx` (Client) | `"use client"` + `dynamic(() => import(...), { ssr: false, loading: ... })` |
| `StudentWorkspaceInteractive.tsx` (Client) | Unchanged interactive curriculum, support form, completion UI |

---

## Changed files

| File | Change |
|------|--------|
| `src/components/academy/StudentWorkspaceInteractiveLoader.tsx` | **Added** — client wrapper for `ssr: false` dynamic import |
| `src/app/academy/dashboard/[courseSlug]/page.tsx` | **Updated** — import loader; removed server-side `next/dynamic` |
| `e2e/phase21-hotfix-workspace.spec.ts` | **Added** — hotfix runtime/hydration regression (Playwright) |
| `docs/audits/student-buyer-flow/qa-evidence/phase21-hotfix/*` | **Added** — evidence (this report references paths below) |

---

## Server / client boundary

- **Serializable props only** cross into `StudentWorkspaceInteractiveLoader` (course slug, modules/lessons IDs, flags, strings, numbers, arrays of plain objects).
- **No** `prisma`, session secrets, or server modules in the client bundle.
- **Enrollment gate** remains in `getEnrolledCourseWorkspace` on the server before any client subtree renders.

---

## Automated verification

| Check | Result |
|-------|--------|
| `npm run check` (`tsc`, `eslint`, `vitest`) | **PASS** — 36 files, **139** tests |
| `npx next build` (local `DATABASE_URL` → `localhost:5432/veyomint`) | **PASS** — compiled + static generation (34/34) |
| Vitest baseline | **139** unchanged |

---

## Next.js runtime compilation (dev)

**Server:** `npm run dev -p 3001` (fresh `.next` after clean rebuild cycle).

**Log evidence:**

- `✓ Compiled /academy/dashboard/[courseSlug]` — no `ssr: false` / Server Components error
- `GET /academy/dashboard` → **200**
- `GET /academy/dashboard/2d-character-animation-fundamentals` → **200**
- `GET /academy/billing` → **200**

Sanitized HTTP probe: `qa-evidence/phase21-hotfix/http-verify-dev-3001.json`

---

## Authenticated course workspace

**Account:** `student@veyomint.local` / `SEED_DEV_PASSWORD` (see `docs/15-LOCAL-DEV-ROLE-CREDENTIALS.md`).

**Verified on clean dev (3001):**

- Unified workspace chrome (`data-auth-workspace`, account sidebar)
- Server-rendered course header, community links, upcoming classes
- Client dynamic island: curriculum, support form, lesson controls (after chunk load)

Screenshots (sanitized):  
`qa-evidence/phase21-hotfix/workspace-empty-localStorage.png`  
`qa-evidence/phase21-hotfix/workspace-consent-granted.png`  
`qa-evidence/phase21-hotfix/workspace-consent-denied.png`

---

## Hydration / client-load verification

**Classification: CLIENT-ONLY WORKAROUND VERIFIED** (not “ROOT CAUSE VERIFIED AND FIXED” for hydration).

Playwright (`e2e/phase21-hotfix-workspace.spec.ts`, config `qa-evidence/phase21-hotfix/playwright.hotfix.config.ts`, base `http://localhost:3001`):

| Scenario | localStorage `veyomint_analytics_consent` | 5× hard reload | Client nav from dashboard |
|----------|-------------------------------------------|----------------|----------------------------|
| empty | (absent) | PASS | PASS |
| granted | `granted` | PASS | PASS |
| denied | `denied` | PASS | PASS |

**Critical console** (hydration, chunk load, `ssr: false`, uncaught page errors): **none** — `qa-evidence/phase21-hotfix/hydration-console-summary.json`

**Note:** Analytics consent banner assertion is **skipped when no GA/GTM IDs** are configured in env (banner correctly absent).

**Chunk load sanity:** `qa-evidence/phase21-hotfix/chunk-debug-dev-3001.json` — `curriculumVisible: true` on clean dev.

---

## Production build

| Command | Result |
|---------|--------|
| `npx next build` with reachable local Postgres | **SUCCESS** (full trace in hotfix session) |
| `next start -p 3100` | **Requires** intact production `.next` (do not run `next dev` against same tree concurrently) |

**Historical EPERM (Windows):** `prisma generate` / `query_engine-windows.dll.node` rename lock — not bypassed via schema/version changes. **Mitigation used:** stop Node processes holding `.next`, `Remove-Item -Recurse -Force .next`, rebuild.

**Stale dev artifact issue (QA):** Corrupt/mixed `.next` produced `_next/static/*` **404** and perpetual “Loading curriculum…”. Resolved by deleting `.next` and restarting **one** dev server. Logged in `qa-evidence/phase21-hotfix/chunk-debug.json` (failing) vs `chunk-debug-dev-3001.json` (passing).

---

## Remaining blockers / risks

1. **Hydration root cause** — still addressed via `ssr: false`, not SSR-aligned markup/state.
2. **Local QA hygiene** — simultaneous `dev` + `start`, or HMR after failed compile, can poison `.next`; independent QA should restart dev or use `next build && next start` on a clean tree.
3. **Auth rate limit** — burst Playwright logins can hit **429** on `/api/auth/login`; space scenarios or reuse session.
4. **Remote DB build** — `next build` fails static/data collection if `DATABASE_URL` points at unreachable Neon; use local Postgres for build QA.

---

## Phase 3

**Not started.**

---

## Definition of done

| Criterion | Status |
|-----------|--------|
| Next.js compiles affected routes | **Yes** |
| Authenticated course workspace renders | **Yes** (dev + Playwright) |
| No related compile HTTP 500 | **Yes** (clean dev) |
| Server authorization intact | **Yes** (unchanged server fetch) |
| Interactive functionality | **Yes** (dynamic client island loads) |
| Automated regression | **Yes** (139 tests) |
| Hydration honestly classified | **CLIENT-ONLY WORKAROUND VERIFIED** |

---

**P0 COMPILATION BLOCKER RESOLVED — READY FOR INDEPENDENT RUNTIME QA.**