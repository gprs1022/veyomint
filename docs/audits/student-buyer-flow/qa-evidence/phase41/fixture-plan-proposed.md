# Phase 4.1 — Proposed local QA fixtures (awaiting product-owner approval)

**Database:** Local Postgres per `.env` (`localhost:5432/veyomint`) — **not** production.

**Current snapshot (2027-01-01):** `fee_invoices` **0** rows; `orders` with `PAID` **0** rows. Cross-user document browser QA and populated print QA are **blocked** until fixtures exist.

## Reuse

| Need | Existing seed account |
|------|------------------------|
| Student A | `student@veyomint.local` (`ed2ccac4-3937-4f17-8b02-1ca7331ef0e1`) |
| Student B | `both@veyomint.local` (`71f42b55-3309-4289-badc-fe71fef6bc52`) or new `student-b@veyomint.local` |
| Buyer + licenses | `buyer@veyomint.local` |
| Password disposable | New `qa-password-rotate@veyomint.local` via `seedDevRoleUsers` pattern (password from `SEED_DEV_PASSWORD`) |

## Proposed additions (no real payments)

1. **FeeInvoice** — Student A: one `PAID`, one `PENDING`; Student B: one `PAID` (distinct `invoiceNumber`s); link optional `orderId` only when a real test `Order` exists.
2. **Order** — Student A: one `PAID` academy checkout row (use existing test checkout / admin invoice tooling in seed, not live Razorpay).
3. **Multi-page billing** — Student A: ≥6 invoice rows (mixed status) for print pagination.
4. **Store licenses** — `buyer@veyomint.local`: at least one `License` tied to seeded product (if product seed exists).
5. **Sessions** — Two browser contexts for disposable password account after creation.

## Constraints

- No Razorpay live charges; amounts from existing course `price_minor` only.
- No fabricated GSTIN / legal entity fields beyond existing academy name in DB.
- Credentials never committed; use `SEED_DEV_PASSWORD` rotation documented only in `15-LOCAL-DEV-ROLE-CREDENTIALS.md`.

**Approval required before:** `prisma` seed extension, SQL inserts, or password rotation on shared QA accounts.