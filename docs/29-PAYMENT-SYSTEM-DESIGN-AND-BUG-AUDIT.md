# 29 — Payment System Design, Razorpay Bug Audit & Future Plan (Hinglish)

> **Date:** 2026-12-31  
> **Scope:** Veyomint Academy + Creative Store — Razorpay Checkout, Webhooks, Refunds, Concurrency, aur Reliability  
> **Rule:** Is document mein koi bhi API key, secret, ya `.env` value included nahi hai.

---

## 1. Current Verified Status (Config & Dashboard)

- **Razorpay Live Account:** Activated (`Dec 15, 2026`), Website `https://veyomint.com/` **Approved**, `rzp_live_*` key active, IP Whitelist Off (Vercel serverless compatible).
- **Payment Methods Active:** UPI, UPI Autopay, Visa, MasterCard, RuPay, Netbanking (43 banks). Max domestic limit `₹50,000` (₹1 live test allowed). Automatic Capture ON.
- **Webhook (`https://veyomint.com/api/webhooks/razorpay`):** Enabled with all **5 events**:
  - `payment.captured`
  - `payment.failed`
  - `order.paid` *(currently unhandled safe `200`; fulfillment `payment.captured` se hoti hai)*
  - `refund.created`
  - `refund.processed`
- **Local `.env`:** `RAZORPAY_KEY_ID` (`LIVE`), `RAZORPAY_KEY_SECRET`, aur `RAZORPAY_WEBHOOK_SECRET` properly set hain (zero duplicates).

### Live ₹1 test products (QA setup — no payment attempted in admin QA)

| Surface | Public URL (local) | Production path | Catalog facts |
| :--- | :--- | :--- | :--- |
| **Academy** | `http://localhost:3000/academy/courses/razorpay-live-test-1-inr` | `/academy/courses/razorpay-live-test-1-inr` | `priceMinor: 100`, `PUBLISHED`, enrollment open |
| **Creative Store** | `http://localhost:3000/store/shop/razorpay-live-test-1-inr` | `/store/shop/razorpay-live-test-1-inr` | **Title:** `Razorpay Live Test Asset (₹1)` · **SKU:** `VST-TEST-1INR` · **Slug:** `razorpay-live-test-1-inr` · **Category:** `ANIMATION_ASSET` (Animation Assets) · **Price / Compare at:** `₹1` each (`priceMinor: 100`; compare-at `100` — no fake discount badge) · **Status:** `PUBLISHED` · **Add to Cart** visible on shop page |

- Store asset **2026-12-31** ko `/admin/store` → Add Digital Asset se create hua; `/admin/store` aur `/store/shop/razorpay-live-test-1-inr` par price verify hua. **Existing store products touch nahi kiye.**

> **Phase 1 landed (2026-12-31):** PAY-001–007 implemented. **Live test playbook:** [30-PAYMENT-LIVE-TEST-SCENARIOS.md](./30-PAYMENT-LIVE-TEST-SCENARIOS.md).

---

## 2. Ideal Payment System Design (Architecture)

```mermaid
sequenceDiagram
  autonumber
  actor U as User Browser
  participant S as Next.js Server
  participant DB as PostgreSQL (Tx)
  participant R as Razorpay API / Checkout
  participant W as Webhook (/api/webhooks/razorpay)

  U->>S: POST checkout (slug/assetIds, idempotencyKey)
  S->>DB: DB se authoritative price fetch + PENDING Order create (providerOrderId=null)
  S->>R: orders.create(amountMinor, INR, receipt, notes)
  R-->>S: providerOrderId
  S->>DB: UPDATE Order SET providerOrderId
  S-->>U: { orderId, providerOrderId, publicKeyId, amountMinor }

  U->>R: Razorpay Checkout open & pay (UPI / Card / Netbanking)
  alt Client callback pehle aaye
    R-->>U: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
    U->>S: POST /checkout/verify
    S->>S: HMAC-SHA256 signature verify (timing-safe)
    S->>DB: TX: SELECT ... FOR UPDATE + amount/currency check + PAID + access grant + outbox email
  end
  par Async source of truth (tab band ho jaye tab bhi chalega)
    R->>W: POST payment.captured (raw body + x-razorpay-signature)
    W->>W: Raw-body HMAC verify + eventId idempotency
    W->>DB: Same shared fulfill function (already PAID ho to no-op)
  end
```

### Order State Machine (Kabhi Backwards Nahi Jaana)

```mermaid
stateDiagram-v2
  [*] --> PENDING: Order created
  PENDING --> PAID: Verified signature / payment.captured webhook
  PENDING --> FAILED: payment.failed / mismatch / expired
  FAILED --> PAID: Late verified payment.captured (money actually arrived)
  PAID --> REFUNDED: refund.created / refund.processed (access revoked)
  REFUNDED --> [*]: Terminal (kabhi PAID nahi hona chahiye)
```

---

## 3. Complete Failure-Mode Matrix (Har Issue Kaise Handle Hota Hai)

| Failure Scenario | Real Life Mein Kya Hota Hai | Proper System Design Solution | Veyomint Status Today |
| :--- | :--- | :--- | :--- |
| **Double click / double submit** | User 2 baar "Pay" daba deta hai | Button disable + unique `idempotencyKey`; server checks `existingOrder.userId === userId` & reuses unexpired `PENDING` order | **Academy:** Partial (null `providerOrderId` crash) · **Store:** Missing `userId` check |
| **Razorpay `orders.create` timeout/fail** | DB mein stuck `PENDING` row ya orphan Razorpay order | DB row pehle reserve karo; fail hone par retryable/`FAILED` mark karo; same `idempotencyKey` retry par `orders.create` dobara call karo | **Academy:** Bug (#3) · **Store:** Bug (#4) |
| **Paisa kat gaya, internet gaya / tab band** | Client `/verify` server tak nahi pahunchta | `payment.captured` webhook **authoritative source of truth** hai — automatically access unlock + email | **Academy:** Solid · **Store:** Needs lock/guards (#1) |
| **Client `/verify` & webhook ek saath aaye** | Race condition! Double license / double coupon | `SELECT ... FOR UPDATE` row lock + conditional `updateMany WHERE status IN (PENDING, FAILED)` + unique `providerEventId` | **Academy:** Safe · **Store:** Bug (#1) |
| **Amount / currency tampering** | ₹1999 course ke liye ₹1 pay karne ki koshish | Client price kabhi trust mat karo; fulfillment tx ke andar `paidAmountMinor === order.totalAmountMinor && paidCurrency === order.currency` check karo | **Academy:** Safe · **Store:** Missing (#1) |
| **UPI / Bank payment fail (`payment.failed`)** | User ko error nahi dikhta ya button spinner pe atak jata hai | Client `rzp.on("payment.failed")` listen karke error dikhaye + spinner reset kare; webhook order `PENDING` → `FAILED` kare | **Client:** Missing (#7) · **Store Webhook:** Not handled |
| **Delayed UPI capture (30–120 sec)** | Payment "Processing" mein rehta hai | UI pe clear status `"Payment verify ho raha hai..."` + lightweight status polling endpoint; webhook aate hi unlock | **Not Built Yet** (Phase 2) |
| **Refund Razorpay dashboard se** | `refund.*` event mein kabhi `payment.entity.order_id` nahi hota | Fallback lookup by `refund.entity.payment_id`; idempotent `updateMany WHERE status != REFUNDED`; revoke enrollment/license | **Webhook:** Bug (#5) · **Store Refund:** Bug (#2) |
| **Webhook miss / server outage** | Razorpay 24h retry ke baad bhi webhook drop | **Reconciliation Cron** (>15 min purane `PENDING` orders ko Razorpay API `orders.fetchPayments` se sync kare) | **Not Built Yet** (Phase 2) |
| **Email fail after payment success** | Resend API down ho jaye | Payment + access pehle commit karo, email **OutboxJob** se async retry karo (paid order kabhi rollback mat karo) | **Academy & Store:** Already Safe ✅ |
| **Unknown/wrong Razorpay key prefix** | Misconfigured key silently `"test"` ban jaati hai | Unknown prefix par `"unconfigured"` return karo | Bug (#6) |

---

## 4. Evidence-Driven Bug Registry (Verified in Code)

### P0 — Critical (Security / Money / Data Integrity)

#### PAY-001: Store fulfillment mein row lock, amount/currency check, status guard & idempotency missing
- **File:** `src/modules/store/store.service.ts` (`fulfillStoreOrderTransaction`, lines 171–246)
- **Problem:**
  - Plain `tx.storeOrder.findUnique` use ho raha hai (`FOR UPDATE` lock nahi hai).
  - `paidAmountMinor` aur `paidCurrency` verify nahi hote.
  - Unconditional `tx.storeOrder.update` se `REFUNDED` order wapas `PAID` ho sakta hai.
  - Concurrent client verify + webhook se **double commercial license keys** aur **double `storeCoupon.usedCount`** increment ho sakta hai.
- **Fix:**
  - `SELECT ... FROM store_orders WHERE id = ${params.orderId}::uuid FOR UPDATE` inside `prisma.$transaction`.
  - Status guard: `PAID` with licenses → return early; non-`PENDING`/`FAILED` → throw `ConflictError`.
  - Amount & currency match check (mismatch par `FAILED` mark + `ValidationError`).
  - Atomic `updateMany WHERE status IN (PENDING, FAILED)` (`count !== 1` ho to return early before coupon increment / license create).
  - `webhook.service.ts` aur `verifyAndFulfillStorePayment` dono se `paidAmountMinor` & `paidCurrency` pass karein.

#### PAY-002: Store refund idempotent nahi hai (`providerEventId` unused)
- **File:** `src/modules/store/store.service.ts` (`processStoreOrderRefund`, lines 285–306)
- **Problem:** `providerEventId` aur `rawPayload` parameters ignore ho rahe hain; har retry pe unconditional update chalta hai.
- **Fix:** Conditional `updateMany WHERE status != REFUNDED` use karein aur already refunded ho to safe no-op return karein. *(Phase 2 mein dedicated `store_payment_events` table add karein.)*

---

### P1 — High (Reliability / Edge Cases)

#### PAY-003: Academy stuck `PENDING` order retry crash (`500`)
- **File:** `src/modules/billing/billing.service.ts` (`initiateCourseCheckout`, lines 120–198)
- **Problem:** DB `PENDING` order `provider.createOrder()` se pehle banta hai. Agar Razorpay fail/timeout ho, order `providerOrderId: null` pe atak jata hai; same `idempotencyKey` retry karne par Prisma unique constraint error (`500`) aata hai. `course.priceMinor < 100` pre-check bhi missing hai.
- **Fix:**
  - `course.priceMinor < 100` par `ValidationError` throw karo.
  - Unexpired `PENDING` order with `providerOrderId === null` mile to `provider.createOrder()` retry karke update karo.
  - Fresh draft order par `createOrder()` fail ho to `FAILED` mark karke rethrow karo.

#### PAY-004: Store checkout mein missing `userId` ownership check & orphan Razorpay order
- **File:** `src/modules/store/store.service.ts` (`createStoreCheckoutOrder`, lines 72–162)
- **Problem:**
  - `existing` `PENDING` order reuse karte waqt `existing.userId === (userId ?? null)` verify nahi hota (cross-account order reuse risk).
  - `provider.createOrder()` DB insert se pehle call hota hai — DB fail hone par Razorpay par orphan order reh jata hai.
- **Fix:** `existing.userId` mismatch par `ConflictError` throw karo; DB fail hone par `providerOrderId` + `orderNumber` error log karo (ya Academy jaisa DB-first reserve pattern adopt karo).

#### PAY-005: Webhook `refund.*` mein `refund.entity.payment_id` fallback missing
- **File:** `src/modules/billing/webhook.service.ts` (lines 141–160)
- **Problem:** Sirf `payload.payment.entity.order_id` check hota hai. Razorpay ke kuch `refund.*` payloads mein `order_id` missing hota hai aur sirf `payload.refund.entity.payment_id` milta hai.
- **Fix:** `paymentEntity?.order_id` absent ho to `Order` / `StoreOrder` ko `providerPaymentId` se lookup karo. `order.paid` safe `200` no-op rahe.

#### PAY-006: `getRazorpayKeyMode()` unknown prefix ko `"test"` return karta hai
- **File:** `src/modules/billing/payment-provider.ts` (lines 8–14)
- **Problem:** Line 13 par koi bhi non-empty unknown prefix `"test"` return hota hai.
- **Fix:** Sirf `rzp_test_` → `"test"`, `rzp_live_` → `"live"`, baaki sab → `"unconfigured"`.

#### PAY-007: Client checkout mein `rzp.on("payment.failed")` missing
- **Files:**
  - `src/components/academy/CheckoutClient.tsx` (lines 97–148)
  - `src/components/store/StoreCheckoutClient.tsx` (lines 141–179)
- **Problem:** Payment fail hone par gateway ka error description nahi dikhta aur spinner/busy state reliably reset nahi hota. `StoreCheckoutClient` mein Test/Live mode banner aur `gatewayConfigured` pre-check bhi nahi hai.
- **Fix:** Dono clients mein `rzp.on("payment.failed", (resp) => ...)` add karke clear error message dikhao + `loading`/`busy` ko `false` karo.

---

### P2 — Minor UI Bugs (₹1 Test Course Setup ke Dauran Mile)

#### PAY-008: Academy Course Create / Public Page Mismatches
- Public course page hardcoded **`Sandeep Singh (ToonAcharya)`** dikhata hai even when custom instructor (`Veyomint QA`) saved ho.
- "About this course" section custom description ki jagah **subtitle** dikhata hai.
- Course create form submit ke baad inputs reset nahi hote; Category/Level inputs form mein exposed nahi hain.

#### PAY-009: Creative Store Admin — Add Digital Asset UX (₹1 test setup ke dauran)
- **File:** `src/components/store/AdminStoreClient.tsx` (create-asset form)
- **Problems (payment-adjacent ops, not money bugs):**
  1. **Compare At (INR)** clear karne par field wapas **`999`** default par revert ho jata hai — ₹1 test asset ke liye manually `1` set karna pada (fake “was ₹999” discount risk agar admin galti se empty chhod de).
  2. **Publish ke baad form reset nahi hota** — accidental double-submit / duplicate SKU risk.
  3. **Draft / Published** aur **Featured** toggles form mein nahi — create path hardcodes `status: "PUBLISHED"` aur `featured: true`.
  4. **400 validation** par generic `"Invalid request input"` — field-level Zod messages UI ko nahi milte (debug slow).
- **Fix (Phase 2):** Sensible compare-at empty → `null`; post-success form reset; explicit publish/featured controls; surface `json.error.message` / issue paths from API.

---

## 5. Phased Implementation Plan (Future Roadmap)

### Phase 1 — Critical Correctness (Immediate — Before Real Traffic)
- [x] **PAY-001:** `fulfillStoreOrderTransaction` row lock + amount/currency check + status guard + atomic `updateMany` *(2026-12-31)*
- [x] **PAY-002:** `processStoreOrderRefund` conditional status guard (idempotent) *(2026-12-31)*
- [x] **PAY-003:** `initiateCourseCheckout` `priceMinor >= 100` + `providerOrderId: null` retry recovery *(2026-12-31)*
- [x] **PAY-004:** `createStoreCheckoutOrder` `userId` owner check + DB-first reserve + failed gateway cleanup *(2026-12-31)*
- [x] **PAY-005:** Webhook `refund.*` `payment_id` fallback lookup *(2026-12-31)*
- [x] **PAY-006:** `getRazorpayKeyMode()` unknown prefix → `"unconfigured"` *(2026-12-31)*
- [x] **PAY-007:** `rzp.on("payment.failed")` handler in Academy & Store checkout clients *(2026-12-31)*
- [x] Unit tests in `tests/billing.test.ts` & `tests/store.test.ts` *(2026-12-31)*

### Phase 2 — Production Resilience & UX
- [x] **Reconciliation Cron (`/api/cron/reconcile-payments`):** `CRON_SECRET` Bearer; `vercel.json` `*/15 * * * *` *(2026-12-31)*
- [x] **Delayed Capture Polling:** `GET /api/payments/order-status` + client poll (3s × 20) *(2026-12-31)*
- [x] **Store Payment Events Table:** migration `0010_store_payment_events` + webhook/refund upsert *(2026-12-31)*
- [x] **Store `payment.failed` Webhook:** `PENDING` → `FAILED` *(2026-12-31)*
- [x] **Store Test/Live Mode Banner & `gatewayConfigured` Check** *(Phase 1 PAY-007)*
- [x] **PAY-008:** Instructor display + create form reset/category/level *(2026-12-31)*
- [x] **PAY-009:** Store admin asset form UX *(2026-12-31)*

### Phase 3 — Observability & Admin Ops
- [x] Admin **Payments** tab (`/admin/payments`) + `POST /api/admin/payments/sync` *(2026-12-31)*
- [x] Alerting: structured log `payment_webhook_signature_invalid` + outbox alert on reconciliation auto-fulfill *(2026-12-31)*
- [x] Monthly CSV: `GET /api/admin/payments/reconciliation?month=YYYY-MM` *(2026-12-31)*
- [ ] Archive live-test catalog items after ₹1 verification completes *(operational — live UPI + store refund verified 2027-01-01; see [30-PAYMENT-LIVE-TEST-SCENARIOS.md](./30-PAYMENT-LIVE-TEST-SCENARIOS.md) §9 & §11)*:
  - Academy: `/academy/courses/razorpay-live-test-1-inr` → `DRAFT` / unlisted / delete per policy
  - Store: `/store/shop/razorpay-live-test-1-inr` (`VST-TEST-1INR`) → unpublish or remove

---

## 6. Verification Checklist (Before Marking Done)

1. **Automated checks:**
   - `npm run typecheck` — 0 errors
   - `npm run lint` — 0 errors
   - `npm test -- --run` — all unit/integration tests pass (including new PAY-001 to PAY-007 tests)
2. **Production deploy checks (Vercel):**
   - Confirm `RAZORPAY_KEY_ID` (`rzp_live_*`), `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` match Razorpay Live Dashboard.
   - Run **1 real ₹1 UPI test — Academy** on `/academy/courses/razorpay-live-test-1-inr` in production.
   - Confirm: `Order` → `PAID`, `Enrollment` → `ACTIVE`, `FeeInvoice` → `PAID`, confirmation email via Outbox, webhook **HTTP 200**.
   - Run **1 real ₹1 UPI test — Store** on `/store/shop/razorpay-live-test-1-inr` (full steps: [30-PAYMENT-LIVE-TEST-SCENARIOS.md](./30-PAYMENT-LIVE-TEST-SCENARIOS.md)).
   - Confirm Store: `StoreOrder` → `PAID`, `AssetLicense` issued once, coupon `usedCount` increments once, confirmation email via Outbox, webhook **HTTP 200**.
   - Test **failed/cancelled payment** (Academy + Store) → clean error message, spinner reset ([PAY-007](#pay-007-client-checkout-mein-rzponpaymentfailed-missing)), retry without `500`.
   - Test **refund** from Razorpay Dashboard → Academy enrollment revoke + Store license revoke; order `REFUNDED` idempotent on webhook retry ([PAY-002](#pay-002-store-refund-idempotent-nahi-hai-providereventid-unused)).
