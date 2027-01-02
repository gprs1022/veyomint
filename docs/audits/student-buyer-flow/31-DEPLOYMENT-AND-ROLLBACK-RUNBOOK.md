# 31 — Deployment & Rollback Runbook

**Hosting (documented):** Vercel + Neon Postgres per `README.md` and `docs/13-ENVIRONMENT-DEPLOYMENT-AND-RUNBOOK.md`.  
**This pass:** no deploy executed.

---

## Deploy

```bash
# CI / Vercel production
npm run vercel-build
# equals: prisma generate && prisma migrate deploy && seed-if-empty && next build
```

1. Merge approved release branch to `main`.
2. Verify Vercel production env: `DATABASE_URL`, `DIRECT_URL`, auth, Razorpay, `NEXT_PUBLIC_*`.
3. Allow build + migrate to complete.
4. Run post-deploy smoke (doc 30).

---

## Backup

- **Neon:** snapshot or branch before deploy.
- **RPO/RTO:** follow provider; not measured in this audit.

---

## Rollback triggers

- Sustained **5xx** on `/api/health/ready` or academy/login after deploy
- Payment webhook verification failures / duplicate enrollments
- Session invalidation for all users
- Data corruption on `orders` / `enrollments`

---

## Rollback procedure

1. **Vercel:** promote previous production deployment (instant).
2. **Database:** only if bad migration shipped — restore snapshot or forward-fix migration (Phase 5 shipped **no** new migrations).
3. Re-run smoke on rolled-back version.
4. Incident log + PO notification.

---

## Payment verification after rollback

- Do not replay webhooks blindly; use admin reconciliation + `docs/30-PAYMENT-LIVE-TEST-SCENARIOS.md`.