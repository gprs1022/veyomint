# 15 — Local dev role credentials

**Local and staging only.** Do not use these passwords in production. Rotate or delete QA accounts before go-live.

Apply (or refresh) accounts:

```bash
npm run db:seed
```

If the database already has users, seed still **upserts** the QA accounts below (`seedDevRoleUsers`) and syncs **`UserCapability`** rows (Buyer / Student).

**Account hub smoke** (after `npm run dev`):

```bash
$env:QA_BASE_URL='http://localhost:3000'
npm run qa:account
npm run qa:smoke
```

If port 3000 serves an **old** dev process (login 500, legacy register UI), stop that process and run a single `npm run dev` with `NODE_ENV=development`. See [18-CENTRAL-ACCOUNT-AND-CAPABILITIES.md](./18-CENTRAL-ACCOUNT-AND-CAPABILITIES.md).

On **Vercel production**, QA accounts are **skipped** unless you set `SEED_DEV_ROLE_USERS=1` (not recommended on live Neon). Use **Preview** or local Postgres for role QA.

---

## Passwords (`.env`)

| Variable | Default | Used for |
| --- | --- | --- |
| `SEED_ADMIN_PASSWORD` | `ChangeMeImmediately!2026` | Super Admin |
| `SEED_DEV_PASSWORD` | `LocalDevOnly!2026` | Academy Admin + all `USER` QA accounts |

Override emails with `SEED_*_EMAIL` in `.env` (see `.env.example`).

---

## Accounts

| Role | Email (default) | `customerRole` | Typical landing (no `callbackUrl`) |
| --- | --- | --- | --- |
| **SUPER_ADMIN** | `admin@veyomint.com` | — | `/super-admin` |
| **ACADEMY_ADMIN** | `academy-admin@veyomint.local` | — | `/academy-admin` (scoped to Veyomint Academy) |
| **USER** | `buyer@veyomint.local` | `BUYER` | `/store` |
| **USER** | `student@veyomint.local` | `STUDENT` | `/academy` |
| **USER** | `both@veyomint.local` | `BOTH` | `/account` |

Staff must sign in with **email + password** (Google sign-in is not offered for staff roles).

Customers with active enrollments or paid store licenses are routed per `resolvePostLoginPath` in [Veyomint-Final.md](./Veyomint-Final.md) §08 — the QA users above have neither until you grant enrollment or complete a test purchase.

---

## Quick checks

| Goal | Login | Then open |
| --- | --- | --- |
| Manage access / platform | Super Admin | `/super-admin` → **Manage access** |
| Roster / enrollments | Academy Admin | `/academy-admin` |
| Account hub | `both@veyomint.local` | `/account` |
| Register UI interests | — | `/register` (live flow, not seeded) |

---

## Related

- [05-CLEAN-SEED-DATA.md](./05-CLEAN-SEED-DATA.md) — CMS and Academy content
- [13-ENVIRONMENT-DEPLOYMENT-AND-RUNBOOK.md](./13-ENVIRONMENT-DEPLOYMENT-AND-RUNBOOK.md) — deploy and secrets