# 30 — Payment Live Test Scenarios (Post Phase 1–3)

> **Audience:** Human QA + Cursor agent after Vercel deploy  
> **Prereqs:** `RAZORPAY_KEY_ID` (`rzp_live_*`), `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `CRON_SECRET`, migrated DB (`0010_store_payment_events`)  
> **Reference:** [29-PAYMENT-SYSTEM-DESIGN-AND-BUG-AUDIT.md](./29-PAYMENT-SYSTEM-DESIGN-AND-BUG-AUDIT.md)

---

## 0. Deploy gate (agent / CI)

1. `npm run typecheck` — 0 errors  
2. `npm run lint` — 0 errors (warnings OK if pre-existing)  
3. `npm test -- --run` — all pass  
4. Production migrate: `npx prisma migrate deploy` on Vercel Postgres (`DIRECT_URL`)  
5. Vercel env vars match Razorpay Live dashboard (no test keys on prod)  
6. Razorpay webhook URL: `https://veyomint.com/api/webhooks/razorpay` — all 5 events enabled  
7. Optional cron: `GET /api/cron/reconcile-payments` with `Authorization: Bearer <CRON_SECRET>` (`vercel.json` runs daily at `0 4 * * *` UTC for Vercel Hobby compatibility; use an external scheduler if 15-min cadence is desired)

---

## 1. Catalog setup (production admin)

Create **two** ₹1 products (or reuse slugs below). Unpublish when tests finish (§6).

| Surface | Suggested slug | SKU (store) | Fields |
| :--- | :--- | :--- | :--- |
| Academy | `razorpay-live-test-1-inr` | — | `priceMinor: 100`, `PUBLISHED`, enrollment open, instructor e.g. `Veyomint QA` |
| Store | `razorpay-live-test-1-inr` | `VST-TEST-1INR` | `priceMinor: 100`, compare-at empty or `100`, `PUBLISHED`, Add to Cart |

**Admin paths:** `/admin/academy` (create course), `/admin/store` (Add Digital Asset — use Draft/Published toggle).

---

## 2. Happy path — Academy ₹1 UPI

| Step | Action | Expected |
| :---: | :--- | :--- |
| 1 | Sign in → `/academy/courses/razorpay-live-test-1-inr` → Pay | Razorpay Live checkout opens (no test banner) |
| 2 | Complete **₹1 UPI** | Redirect to `/academy/dashboard/<slug>` |
| 3 | DB / admin | `orders.status = PAID`, `enrollments.status = ACTIVE`, invoice paid |
| 4 | Razorpay dashboard | Webhook `payment.captured` → **HTTP 200** |
| 5 | Email / outbox | Enrollment email queued (or sent) |

---

## 3. Happy path — Store ₹1 UPI

| Step | Action | Expected |
| :---: | :--- | :--- |
| 1 | Sign in → add ₹1 asset to cart → `/store/checkout` | Gateway configured banner (live mode) |
| 2 | Pay ₹1 UPI | Order confirmed + **one** license key |
| 3 | DB | `store_orders.status = PAID`, **one** `asset_licenses` row, coupon `usedCount` +1 only if coupon used |
| 4 | Webhook | `payment.captured` → **200** |
| 5 | `/store/account` | Download / license visible |

---

## 4. Failed payment (PAY-007)

| Surface | Steps | Expected |
| :--- | :--- | :--- |
| Academy | Start checkout → cancel UPI / use failing test flow | Inline error, **Pay** button enabled again (not stuck spinner) |
| Store | Same | Same + no phantom `PAID` order |
| Webhook | Razorpay `payment.failed` if emitted | Academy/Store `PENDING` → `FAILED` where applicable |

---

## 5. Refund (dashboard)

1. In Razorpay Live → locate ₹1 payment → **Full refund**  
2. **Academy:** enrollment `REVOKED`, order `REFUNDED`  
3. **Store:** licenses `isRevoked = true`, order `REFUNDED`  
4. Replay webhook (Razorpay retry) → still **200**, no double-revoke errors  
5. Store: row in `store_payment_events` for refund event id  

---

## 6. Reconciliation & admin ops

| Check | How | Expected |
| :--- | :--- | :--- |
| Manual sync | `/admin/payments` → **Sync with Razorpay** on a stuck `PENDING` row (if any) | Fulfills if captured at gateway |
| Cron | `curl -H "Authorization: Bearer $CRON_SECRET" https://veyomint.com/api/cron/reconcile-payments` | JSON summary, no 401 |
| CSV | `/admin/payments` → Download CSV for current month | Academy + store paid rows |
| Alert | Auto-fulfill via cron | `outbox_jobs` inquiry alert to `ADMIN_ALERT_EMAIL` (if set) |

---

## 7. Delayed UPI / polling

1. If verify API fails briefly but UPI captured, UI shows **"Payment verify ho raha hai…"**  
2. Within ~60s, polling `/api/payments/order-status?scope=academy|store&orderId=…` should see `PAID` + `accessGranted: true`  
3. User lands on dashboard or store confirmation  

---

## 8. Regression spot checks

- **Cross-account:** Store checkout idempotency key cannot resume another user's session (`409` / conflict).  
- **Amount integrity:** Tampered webhook amount must **not** grant access (store/order `FAILED`).  
- **Instructor (PAY-008):** Course with custom instructor name shows that name, not forced Sandeep card.  
- **Store admin (PAY-009):** Empty compare-at stays empty; form resets after create; draft vs published works.  

---

## 9. Cleanup (mandatory after live test)

| Item | Action |
| :--- | :--- |
| Academy course `razorpay-live-test-1-inr` | Set **DRAFT** or unlist / delete per policy |
| Store asset `VST-TEST-1INR` | **Unpublish** or delete |
| Razorpay | Optional: refund any remaining ₹1 test charges |

---

## 10. Agent prompt snippet (copy-paste)

```text
On https://veyomint.com after deploy:
1. Run automated gate from docs/30-PAYMENT-LIVE-TEST-SCENARIOS.md §0.
2. Create or verify ₹1 Academy + Store products (§1).
3. Execute §2–§5 (UPI success, failed payment, refund) and capture webhook HTTP status from Razorpay dashboard.
4. Check /admin/payments stuck list empty or sync works (§6).
5. Unpublish test catalog (§9).
Report: pass/fail per section, order IDs, webhook event IDs, screenshots optional.
```

---

**Hinglish summary:** Deploy ke baad pehle §0 gate, phir prod admin se ₹1 course + asset, real UPI success/fail/refund teeno chalao, webhook 200 confirm karo, `/admin/payments` aur CSV check karo, last mein test products hata dena.