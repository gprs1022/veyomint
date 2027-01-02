# 30 — Production Release Checklist

**Product:** Veyomint Student & Buyer experience  
**Date:** 2027-01-02

---

## Mandatory gates

| Gate | Owner | Status |
|------|-------|--------|
| `npm run check` (160 tests) | Eng | **PASS** (2027-01-02) |
| `npm run build` / Vercel `vercel-build` | Eng | **PASS** clean `.next` rebuild |
| Phase 5 Playwright 83/84 | QA | **PASS** (1 skip consent automation) |
| Phase 4 billing security 9/9 | QA | **PASS** (historical; fixtures in DB) |
| **33 Gate A** auth artifacts | Security | **PASS** (gitignore + redaction) |
| **33 Gate B** chunk/runtime | QA | **PASS** — rc `3101` + doc **34** |
| **35** catalog unpublish plan | Product | **PENDING PO** — script ready |
| **35** consent overlap @375×812 | QA | **PASS** local (P5-007) |
| **35** `/store/account` nested main | QA | **FIXED** — re-verify on staging |
| **33 Gate D** Razorpay test E2E | Payments | **BLOCKED** until test keys on staging |
| **33 Gate F** GTM consent runtime | QA | **PARTIAL** local / **PENDING** staging |
| No open **P0** security | Security | **PASS** this scope |
| PO sign-off on conditions | Product | **PENDING** |

---

## Blockers / conditions

| ID | Severity | Item |
|----|----------|------|
| REL-01 | **P2** | Razorpay sandbox smoke post-deploy (`docs/30-PAYMENT-LIVE-TEST-SCENARIOS.md`) |
| REL-02 | **P2** | Consent banner staging sign-off @320–390 + desktop (local overlap fixed — doc **35**) |
| REL-03 | **P2** | a11y labels | **CLOSED** doc **33** |
| REL-05 | **P2** | Unpublish `razorpay-live-test-1-inr` academy + store (DRAFT, no deletes) |
| REL-04 | **P3** | Full logout + register/forgot-password manual smoke |

---

## Staging deploy (before production — doc **35** §14, execution **36**)

- [x] PO approves controlled staging deployment (2027-01-02 — isolated staging only; **not production**)
- [ ] Cloud staging URL live (doc **36** — **STAGING BLOCKED** until Vercel + Neon staging)
- [ ] PO approves staging deployment plan (doc **35** §14 — **no values** in env list)
- [ ] Isolated staging `DATABASE_URL` / `DIRECT_URL` (not production)
- [ ] `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` = **test** on staging; webhook → staging `/api/webhooks/razorpay`
- [ ] `NEXT_PUBLIC_APP_URL` / `NEXT_PUBLIC_SITE_URL` = staging origin
- [ ] `NEXT_PUBLIC_GTM_ID` set for Gate F
- [ ] Resend (or sink) for Gate E
- [ ] Staging access restriction + noindex
- [ ] `npm run vercel-build` green on staging target
- [ ] Gates D, E, F executed on staging (playbooks §15–17)
- [ ] Approved catalog unpublish on staging DB (`razorpay-live-test-1-inr` → DRAFT)

---

## Pre-deploy (production)

- [ ] Backup production Postgres (provider snapshot)
- [ ] Confirm migrations applied (`prisma migrate deploy` — no new migrations in Phase 5)
- [ ] Env vars per `docs/13-ENVIRONMENT-DEPLOYMENT-AND-RUNBOOK.md`
- [ ] `AUTH_COOKIE_DOMAIN=.veyomint.com` (production)
- [ ] Razorpay live keys + webhook secret rotated if needed

---

## Post-deploy smoke (15 min)

- [ ] `GET /api/health/live` + `/api/health/ready`
- [ ] `QA_BASE_URL=https://veyomint.com npm run qa:smoke`
- [ ] Login → academy dashboard → billing (one invoice row)
- [ ] Buyer store downloads (if test account exists on staging/prod)
- [ ] Public `/academy`, `/store`, `/login` — no 500

---

## Approvals

| Role | Name | Date | Approved |
|------|------|------|----------|
| Product owner — staging only | *(controlled staging approved 2027-01-02)* | 2027-01-02 | **Staging scope yes** / **Production no** |
| Product owner — production | | | |
| Engineering lead | | | |
| Security | | | |