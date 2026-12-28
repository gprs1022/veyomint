# 13. Environment, Deployment & Operations Runbook

Practical runbook for running, verifying, deploying, and troubleshooting **Veyomint (`veyomint.com` & `store.veyomint.com`)**.

---

## 1. Environment Variables Matrix

*(Never commit `.env` or secret values to Git. `.env` and `.env*.local` are gitignored.)*

| Variable | Local Development (`.env`) | Vercel Production (`Environment Variables`) | Notes |
| --- | --- | --- | --- |
| `NODE_ENV` | `development` | `production` (auto) | Controls secure cookies & strict outbox errors |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | `https://veyomint.com` | Used in email verification & reset URLs |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | `https://veyomint.com` | Used for canonicals, sitemap, JSON-LD |
| `DATABASE_URL` | `postgresql://postgres:...@localhost:5432/veyomint` | Neon pooled URL | App runtime DB connection |
| `DIRECT_URL` | `postgresql://postgres:...@localhost:5432/veyomint` | Neon direct URL | Required by Prisma migrations |
| `AUTH_SECRET` | Random 32+ char secret | Distinct prod secret | Session signing/crypto |
| `AUTH_COOKIE_DOMAIN` | *(unset locally)* | **`.veyomint.com`** | Enables SSO across `veyomint.com` & `store.veyomint.com` |
| `CRON_SECRET` | Random secret | Distinct prod secret | Protects `POST /api/internal/outbox/process` |
| `RESEND_API_KEY` | Active Resend key | Active Resend key | **Required in prod** — outbox throws if unset |
| `EMAIL_FROM` | `Veyomint <noreply@veyomint.com>` | `Veyomint <noreply@veyomint.com>` | Code reads `EMAIL_FROM` (not `RESEND_FROM`) |
| `EMAIL_REPLY_TO` | `veyomint@gmail.com` | `veyomint@gmail.com` | Reply-to header for transactional mail |
| `RAZORPAY_KEY_ID` | `rzp_test_...` (Test Mode) | `rzp_live_...` (Live Mode) | Keep test keys locally so real money is never charged |
| `RAZORPAY_KEY_SECRET` | Test secret | Live secret | Never expose to client |
| `RAZORPAY_WEBHOOK_SECRET` | *(optional locally)* | Live webhook secret | Verifies `x-razorpay-signature` on `/api/webhooks/razorpay` |
| `NEXT_PUBLIC_GTM_ID` | `GTM-PB4ZWMRM` *(optional)* | **`GTM-PB4ZWMRM`** | Loads GTM after visitor clicks **Accept**; GA4 (`G-LD8YBS4W41`) runs inside GTM (see [25-GTM-GA4-SETUP.md](./25-GTM-GA4-SETUP.md)) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | `""` (empty) | `""` (empty) | Keep empty when using GTM (app loads GTM OR direct GA4, never both) |

---

## 2. Local Development & Verification Commands

```powershell
# Install (postinstall runs prisma generate)
npm install

# First-time DB (migrations + seeds)
npm run setup

# Store catalog only (idempotent upsert)
npm run db:seed:store

# Full published catalog from repo → target DB (services, products, courses, store, blog, SEO pages)
# Point at Neon Production first — copy `DATABASE_URL` from Vercel → Settings → Environment Variables:
#   PowerShell: $env:DATABASE_URL="postgresql://…"; $env:DIRECT_URL=$env:DATABASE_URL; npm run db:seed:sync
npm run db:seed:sync
# Prod URL from `.env.production.local` (gitignored):
npm run db:deploy:prod
npm run db:seed:sync:prod

# If Prisma says "Can't reach database server" but Vercel prod works: router DNS may not resolve `*.neon.tech`
# (common on JioFiber). Test: `nslookup your-endpoint-pooler.region.aws.neon.tech 8.8.8.8` — if only Google DNS works,
# set Windows Ethernet/Wi‑Fi DNS to 1.1.1.1 and 8.8.8.8, then retry. Or rely on Vercel `vercel-build` seed after merge.

# Analytics (production): GTM + GA4 inside GTM — see docs/25-GTM-GA4-SETUP.md
# NEXT_PUBLIC_GTM_ID on Vercel; view users at https://analytics.google.com → Realtime

# Start dev server
npm run dev

# Full quality gate (must pass before pushing to main)
npm run check

# Production compile (stop next dev first if Prisma EPERM on Windows)
npx prisma migrate status
npx next build

# Optional HTML timing baseline (requires next start in another terminal)
npm run start
npm run perf:html-baseline
```

---

## 3. DNS & External Services Setup

### Hostinger DNS (`veyomint.com`)
| Type | Name | Target / Value | Purpose |
| --- | --- | --- | --- |
| `A` | `@` | `216.198.79.1` | Vercel apex domain |
| `CNAME` | `www` | Vercel DNS target | `www.veyomint.com` |
| `CNAME` | `store` | `cname.vercel-dns.com` | `store.veyomint.com` subdomain |
| `CNAME` | `send` | `send.forge.rmta.net` | Resend SPF/sending |
| `CNAME` | `rsend` | `rsend-apne1.forge.rmta.net` | Resend Tokyo region sending |
| `TXT` | `resend._domainkey` | *(Resend DKIM public key)* | Resend DKIM signing |
| `TXT` | `_dmarc` | `v=DMARC1; p=none; rua=mailto:veyomint@gmail.com` | Recommended Gmail DMARC policy |

### Razorpay Live Webhook
- **URL:** `https://veyomint.com/api/webhooks/razorpay`
- **Events:** `payment.captured`, `order.paid`, `refund.processed`
- **Alert Email:** `veyomint@gmail.com`

---

## 4. Postman API Testing
Import all 3 files from `d:\veyomint\postman\`:
1. [veyomint.postman_collection.json](file:///d:/veyomint/postman/veyomint.postman_collection.json) (**11 folders · 112 requests · 102 HTTP handlers** under `src/app/api`; refresh with `node scripts/sync-postman-collection.mjs`)
2. [veyomint.local.postman_environment.json](file:///d:/veyomint/postman/veyomint.local.postman_environment.json)
3. [veyomint.prod.postman_environment.json](file:///d:/veyomint/postman/veyomint.prod.postman_environment.json)

Switch between Dev (`http://localhost:3000`) and Prod (`https://veyomint.com`) using the top-right Postman Environment dropdown or `baseUrl` collection variable.

---

## 5. Vercel + Neon deploy (account hub / Final release)

1. **Commit and push** all app code and `prisma/migrations/0006_*` + `0007_*` to `main` (production is whatever Git `main` last deployed).
2. **Vercel → Project → Settings → Environment Variables (Production)**  
   - `DATABASE_URL` — Neon **pooled** connection string  
   - `DIRECT_URL` — Neon **direct** connection string (required for `prisma migrate deploy` in build)  
   - `AUTH_COOKIE_DOMAIN` = `.veyomint.com` (store + main SSO)  
   - `RESEND_API_KEY`, `EMAIL_FROM="Veyomint <noreply@veyomint.com>"`, `ADMIN_ALERT_EMAILS` (default `veyomint@gmail.com,sandeepsingh957528@gmail.com` — all inquiry/career/creator/capability alerts), Razorpay live keys as applicable  
   - `NEXT_PUBLIC_GTM_ID` = `GTM-PB4ZWMRM` (and leave `NEXT_PUBLIC_GA_MEASUREMENT_ID` empty; see [25-GTM-GA4-SETUP.md](./25-GTM-GA4-SETUP.md))  
3. **Build** uses [`vercel.json`](../vercel.json) → `npm run vercel-build`:  
   `prisma generate` → **`migrate deploy`** → `seed --if-empty` (skips base seed when users exist; still runs SEO starter rules, dev QA users, and **`seedStoreSamples()`** for `/store/shop` assets) → `next build`.
4. After deploy succeeds, verify:  
   ```powershell
   $env:QA_BASE_URL='https://veyomint.com'
   npm run qa:smoke
   ```  
   Expect: `GET /account` → **307** (not 404), register UX **FINAL_interests+optional_roles**, `GET /api/super-admin/users` (anon) → **401** (not 404).
5. **Preview deployments:** use Neon branch or staging DB; set `SEED_DEV_ROLE_USERS=1` only if you intentionally want QA `@veyomint.local` users on that database.

| Migration | Purpose |
| --- | --- |
| `0006_user_customer_role_staff_academy` | `customerRole`, `staffAcademyId`, `USER` role |
| `0007_platform_capabilities_account_profile` | Capabilities, profile fields, inquiry `userId` |

---

## 6. Troubleshooting Playbook

| Symptom | Root Cause | Fix |
| --- | --- | --- |
| Verification email not received on `veyomint.com` | `EMAIL_FROM` or `RESEND_API_KEY` missing/stale in Vercel Production | Set both in Vercel → Production env and **Redeploy** |
| Inquiry saves (`201`) but no Lead Alert / Visitor Confirmation; Vercel logs `validation_error: You can only send testing emails to your own email address` | Production `EMAIL_FROM` still `onboarding@resend.dev` (Dec 2025 sandbox default) | Vercel → **`EMAIL_FROM`** = `Veyomint <noreply@veyomint.com>`, **`ADMIN_ALERT_EMAILS`** = `veyomint@gmail.com,sandeepsingh957528@gmail.com`, **Redeploy** (domain already verified in Resend) |
| Local verification email logs `"invalid_from_address"` | `.env` still uses `onboarding@resend.dev` | Set `EMAIL_FROM="Veyomint <noreply@veyomint.com>"` and restart `next dev` |
| `prisma generate` fails with `EPERM` on Windows | Running `next dev` Node process locks `query_engine-windows.dll.node` | Stop dev server, re-run `prisma generate`, restart |
| Blog detail page crashes on cached request | `unstable_cache` serializes `Date` to ISO string | Always pass `Date \| string` through `toIsoDate()` helper |
| `store.veyomint.com` RSC prefetch `404` on `/academy` / `/services` / `/contact` | Hostname middleware rewrites un-listed paths to `/store/*` | Keep shared prefixes in `STORE_PASSTHROUGH_PREFIXES` and use `<Link prefetch={false}>` |
| Razorpay webhook returns `401` | `RAZORPAY_WEBHOOK_SECRET` missing or mismatched | Match exact secret between Razorpay Dashboard & Vercel Production env |
| Rotating default admin password | Seed account uses `ChangeMeImmediately!2026` | Update via `/academy/profile` after first login |
| Role-wise QA logins (local) | — | [15-LOCAL-DEV-ROLE-CREDENTIALS.md](./15-LOCAL-DEV-ROLE-CREDENTIALS.md); run `npm run db:seed` |
