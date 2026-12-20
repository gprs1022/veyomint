# 16 — QA report (Neon + Vercel)

**QA engineer pass:** 2025-12-20  
**Targets:** `https://veyomint.com`, `https://store.veyomint.com`, local build (`http://127.0.0.1:3100` against local Postgres)  
**Stack under test:** Next.js on Vercel, PostgreSQL on **Neon** (via `DATABASE_URL`). **Supabase is not in this repo** — no Supabase Auth/DB; all auth is session + Prisma on Neon.

**Automation:** `pnpm qa:smoke` (set `QA_BASE_URL`), `pnpm vitest run`, `pnpm build && pnpm test:e2e`  
**Role creds (local):** [15-LOCAL-DEV-ROLE-CREDENTIALS.md](./15-LOCAL-DEV-ROLE-CREDENTIALS.md)

---

## Executive verdict

| Environment | Verdict | Why |
| --- | --- | --- |
| **Local (current branch)** | **Pass** — Final Phases A–F | Role logins, `/account`, Manage access API, register interests, 51 unit tests, 12 Playwright |
| **Production (`veyomint.com`)** | **Fail — release gap** | Live deploy is **older** than local Final work; critical routes/APIs **missing**; QA seed users **not** on Neon |

**Release blocker:** Push current `main` and let Vercel run `pnpm run vercel-build` (migrations **`0006`** + **`0007`**) on Neon via `DIRECT_URL`. Production was last smoke-tested against an **older** deploy (no `/account`, legacy register).

---

## Production smoke (`https://veyomint.com`)

| Check | Result | Notes |
| --- | --- | --- |
| `GET /api/health/live` | **200** | OK |
| `GET /api/health/ready` | **200** (intermittent **503** observed once) | Neon reachable; watch cold starts / pool limits |
| `GET /api/admin/overview` (anon) | **401** | Auth gate OK |
| `GET /api/super-admin/overview` (anon) | **401** | Auth gate OK |
| `GET /account` (anon) | **404** | Route **not deployed** |
| `GET /register` UX | **LEGACY** | “Create your **student** account” — no interest radios |
| `GET /api/super-admin/users` (anon) | **404** | Manage Access API **not deployed** |
| Login `admin@veyomint.com` | **200** | `SUPER_ADMIN` → `/super-admin` (password matches default in many envs — **rotate on prod**) |
| Login `*@veyomint.local` QA users | **401** | Expected: **not seeded** on Neon (`seed --if-empty` + QA skip on production) |
| `store.veyomint.com` health | **200** | Subdomain OK |

---

## Local smoke (`http://127.0.0.1:3100`, same Neon optional — tested with local DB)

| Check | Result |
| --- | --- |
| `GET /account` (anon) | **307** → `/login?callbackUrl=/account` |
| Register UX | **FINAL** — “What would you like to do?” |
| `GET /api/super-admin/users` (anon) | **401** |
| **SUPER_ADMIN** login | **200** → `/super-admin`; `users-search` **200** |
| **ACADEMY_ADMIN** login | **200** → `/academy-admin`; overview **200** |
| **USER** buyer | **200** → `/store`; super-admin API **403** |
| **USER** student | **200** → `/academy`; super-admin API **403** |
| **USER** both | **200** → `/account` page **200**; super-admin API **403** |
| Vitest | **51/51** |
| Playwright | **12/12** (prior run on same build) |

---

## Security & RBAC (production, unauthenticated)

- Admin and super-admin JSON APIs return **401** without session — **pass**.
- No evidence of gated community links in public HTML (not re-crawled every route; Academy workspace still **403** when unenrolled per existing E2E).

---

## Gaps to close before production sign-off

1. **Deploy** current branch to Vercel (build runs `prisma migrate deploy` per `vercel.json`).
2. **Confirm migration `0006`** on Neon (`USER` role, `customer_role`, `staff_academy_id`).
3. **Staging QA users** (optional): Vercel **Preview** + `pnpm db:seed` with `SEED_DEV_ROLE_USERS=1` or run seed against preview DB — **never** on production without intent ([seed skips QA on `VERCEL_ENV=production`](../../prisma/seed.ts)).
4. **Rotate** `admin@veyomint.com` password if still default.
5. Post-deploy re-run: `QA_BASE_URL=https://veyomint.com pnpm qa:smoke` and manual §10 in [Veyomint-Final.md](./Veyomint-Final.md).
6. **Google / Razorpay** — not validated on prod in this pass (env-dependent).

---

## Supabase note

You can use Supabase for **sidecar** tooling (SQL editor, backups, cron) against the same Postgres if you import the Neon connection string, but the app does **not** ship Supabase SDK or RLS. All authorization is **application-layer** (`requireAdmin`, `requireEnrolledStudent`, sessions table).

---

## Sign-off

| Area | Local | Production |
| --- | --- | --- |
| Infra health | Pass | Pass (with occasional ready flake) |
| Final spec A–F | Pass | **Not deployed** |
| Role-wise QA creds | Pass (`pnpm db:seed`) | N/A until deploy + staging seed |
| Recommended action | Merge & deploy | Re-run this report after deploy |