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
7. Optional cron: `GET /api/cron/reconcile-payments` with `Authorization: Bearer <CRON_SECRET>` (`vercel.json` schedule per plan; external scheduler OK for 15-min cadence)

### 0b. Production smoke (2026-12-31 — veyomint.com)

**Automated agent run (no real payment):**

| Check | Result |
| :--- | :--- |
| Homepage ImageKit Category B assets | PASS — `ik.imagekit.io/...`, no 404/console errors |
| `/admin/payments` | PASS — migration `0010` live; stuck list + Sync + CSV visible |
| ₹1 Academy `razorpay-live-test-1-inr` | PASS — ₹1, instructor `Veyomint QA` (PAY-008) |
| ₹1 Store `razorpay-live-test-1-inr` | PASS — ₹1, empty compare-at (PAY-009), Add to Cart |
| Academy checkout same slug | **BLOCKER** — **Test Mode banner** (`rzp_test_*`) on production |

**Root cause:** Vercel **Production** `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` still point to **test** keys (Dec 16 save). Local `.env` live keys ≠ deployed env until you update Vercel **and redeploy**.

**Preflight before real ₹1 UPI (human):**

1. Vercel → Production env: `RAZORPAY_KEY_ID` must start with `rzp_live_` (never commit values to git/docs).
2. `RAZORPAY_KEY_SECRET` = matching live secret; `RAZORPAY_WEBHOOK_SECRET` = live webhook secret from Razorpay dashboard.
3. **Redeploy** latest production deployment (env changes do not apply to running instances until redeploy).
4. Open `https://veyomint.com/academy/checkout/razorpay-live-test-1-inr` signed in — **no** “Razorpay Test Mode active” banner; button text **without** “(Test Mode)”.
5. Repeat on `/store/checkout` after adding ₹1 asset to cart.

**Ops note:** Stuck row `VEY-2026-01003` (₹2,999 PENDING) — use **Sync with Razorpay** on `/admin/payments` only if that checkout was a real abandoned attempt; otherwise leave or mark failed per support policy.

### 0c. Webhook URL vs webhook **secret** (common mix-up)

| Field | Kya daalna hai | Example |
| :--- | :--- | :--- |
| **Razorpay Dashboard → Webhook URL** | Public HTTPS **endpoint** only | `https://veyomint.com/api/webhooks/razorpay` |
| **`RAZORPAY_WEBHOOK_SECRET` (Vercel + `.env`)** | Shared **signing secret** (e.g. 48-char hex from `openssl rand -hex 24`) — **URL mat daalo** | Terminal output / **Change Secret** value |
| Grey placeholder in Vercel UI | Ignore (`https://api.example.com` style text is not your value) | Paste secret into **Value** box only |

**Rule:** Razorpay **Change Secret** aur Vercel **`RAZORPAY_WEBHOOK_SECRET`** mein **byte-for-byte same** string — bina `""` quotes, bina leading/trailing spaces. Phir **Redeploy** (Production, prefer **without** stale build cache if env just changed).

### 0d. Webhook signature failures (`payment_webhook_signature_invalid`)

**Symptom:** `{"level":40,"msg":"payment_webhook_signature_invalid",...}` + **401** on `POST /api/webhooks/razorpay`. Razorpay retries up to ~24h.

**Fix:** See §0c (rotate secret in **both** places → redeploy).

**Verify without new ₹1 payment (preferred after redeploy):**

1. Confirm deployment **Ready** timestamp — only judge logs **after** that time.
2. **Option A — Full refund** (₹0 net): Razorpay Live → existing ₹1 payment → **Full refund** → within seconds `refund.created` / `refund.processed` hit webhook.
3. **Option B — Wait** for Razorpay automatic retry of older failed deliveries.

**How to read Vercel Logs:**

| What you see | Meaning |
| :--- | :--- |
| JSON `payment_webhook_signature_invalid` | **Failure only** — signature mismatch |
| Plain **`POST 200`** on `/api/webhooks/razorpay` | **Success** — no JSON success line by design |
| Old line e.g. `time:1798746833687` (~01:23:53) | **Historical** — not proof of current failure |

**Functional proof (better than hunting warns):** `/admin/payments` counts, `/store/account` empty after store refund, enrollment revoked after academy refund.

**Note:** Client `/verify` can fulfill while webhooks fail — refunds & tab-close recovery need webhook secret correct.

### 0e. Live production scorecard (2027-01-01 — verified on veyomint.com)

| Check | Status |
| :--- | :--- |
| Live keys + webhook secret + redeploy | **DONE** |
| Webhook `POST 200` (e.g. 01:29:47, 01:29:49, 01:30:01) | **DONE** |
| Store ₹1 live UPI + license | **DONE** |
| Academy ₹1 live UPI | **DONE** |
| Store refund → license revoke (`5U44-3JR6-ZD3M-5LMV`) | **DONE** |
| ImageKit, `/admin/payments`, migration `0010` | **DONE** |
| Test Mode banner on prod checkout | **Fixed** (was blocker 2026-12-31) |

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

## 11. Pending checklist (codebase + ops — updated 2027-01-01)

### ✅ Done (no code change required)

- Phase **PAY-001–009** + admin payments + reconcile + polling (see doc 29 §5).
- Production: live Razorpay keys, **webhook secret = 48-char string (not URL)**, redeploy.
- Academy + Store **₹1 live UPI**; Store **refund → auto-revoke**; webhooks **200**.

### ⏳ Ops / QA still open

| # | Task | How |
| :---: | :--- | :--- |
| 1 | **Unpublish test catalog** | Academy + Store `razorpay-live-test-1-inr` → DRAFT / unpublish (§9) |
| 2 | **(Optional)** Academy ₹1 refund | Razorpay full refund → enrollment revoke + webhook 200 |
| 3 | **(Optional)** Failed UPI UX test | Cancel/fail pay → spinner reset (PAY-007) Academy + Store |
| 4 | **(Optional)** Stuck order `VEY-2026-01003` | `/admin/payments` → Sync ya support |
| 5 | **(Optional)** Reconcile cron smoke | `curl` `/api/cron/reconcile-payments` with `CRON_SECRET` |
| 6 | Bank refund timing | ₹1 bank mein **5–7 days** — webhook **seconds** mein |

### 🔧 Codebase backlog (nice-to-have, not payment-critical)

| # | Item |
| :---: | :--- |
| 1 | `/admin/store`: warn if `downloadUrlOrKey` blank on **PUBLISHED** asset |
| 2 | `/store/account`: “File being prepared” when paid but no download URL |
| 3 | Tests: `reconcile-payments.service`, webhook refund fallback |
| 4 | Academy `processOrderRefund` idempotent `updateMany` (parity with Store) |
| 5 | Update doc **29 §3** failure matrix (stale “bug” rows) |

### ❌ Do not do

- Put webhook **URL** into `RAZORPAY_WEBHOOK_SECRET`.
- Treat one old `payment_webhook_signature_invalid` JSON line as “still broken” after redeploy — check **POST 200 after Ready** or refund side-effects.

---

**Hinglish summary:** Secret = terminal/dashboard string, URL sirf Razorpay webhook field mein. Redeploy ke baad naya payment zaroori nahi — refund ya retry se 200 verify karo. Ab sirf cleanup (test items hatao) + optional QA/backlog bacha hai.