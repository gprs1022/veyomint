# 12. Creative Store Subdomain Architecture (`store.veyomint.com`)

**Single Codebase · Dual-Domain Routing · Shared PostgreSQL · Shared Razorpay & Auth**

---

## 1. Architecture Overview

- **`veyomint.com`** remains the uncluttered B2B Technology Company, Creative Studio, and Academy portal.
- **`store.veyomint.com`** serves the dedicated creator marketplace (2D/3D rigs, PSD backgrounds, horror scenes, bundles, voice artists, script writers, rate card, commercial license verifier) from the **exact same Next.js app** via [src/middleware.ts](file:///d:/veyomint/src/middleware.ts).
- **Zero extra hosting cost (`₹0`)**: Hostinger `CNAME store → cname.vercel-dns.com` + Vercel custom domain `store.veyomint.com` (SSL active).
- **Single Sign-On:** `AUTH_COOKIE_DOMAIN=".veyomint.com"` shares `veyomint_session` cleanly across both domains.

---

## 2. Database Schema (`prisma/migrations/0005_creative_store_subdomain`)

8 tables added via explicit Prisma SQL migration (never `db push`):

1. **`store_assets` (`StoreAsset`)** — SKU, slug, title, category (`CHARACTER_RIG`, `PSD_BACKGROUND`, `HORROR_BG`, `ANIMATION_ASSET`, `INTRO_SCENE`, `BUNDLE`), pricing (`priceMinor`, `compareAtMinor`), format (`FLA`, `PSD`), quality, file size label, thumbnail/GIF, protected `downloadUrlOrKey`, `maxDownloads` (default `5`), ratings, status.
2. **`store_coupons` (`StoreCoupon`)** — Unique uppercase `code`, `PERCENT` / `FIXED_MINOR`, `minOrderMinor`, `maxUses`, `usedCount`, `expiresAt`, `isActive`.
3. **`store_orders` (`StoreOrder`)** — `orderNumber` (`VST-YYYY-XXXXXXXX`), `idempotencyKey`, `userId`, buyer details, coupon snapshot, subtotal/discount/total in paise, Razorpay IDs, status (`PENDING`, `PAID`, `FAILED`, `REFUNDED`, `CANCELLED`).
4. **`store_order_items` (`StoreOrderItem`)** — Line items with price/SKU/title snapshots.
5. **`asset_licenses` (`AssetLicense`)** — Unique 16-char `licenseCode` (`XXXX-XXXX-XXXX-XXXX`, excludes `0, O, 1, I`), `downloadCount / maxDownloads`, `isRevoked`, `issuedAt`.
6. **`store_reviews` (`StoreReview`)** — Verified buyer ratings & comments.
7. **`voice_artists` (`VoiceArtist`)** — Languages, styles, `ratePerMinMinor`, avatar, audio sample URL, active flag.
8. **`script_writers` (`ScriptWriter`)** — Genre category, `ratePerScriptMinor`, word count label, highlights, A4 sample pages array.

---

## 3. Key Store Flows & Security Guarantees

- **Mandatory Auth Before Checkout:** Unauthenticated users on `/store/checkout` see inline **Create Account / Sign In** tabs (cart preserved in `localStorage`). Server-side `POST /api/store/checkout` enforces `requireUser()`.
- **Non-Stackable Coupons:** `validateStoreCoupon()` rejects applying a second coupon while one is active. Buyers can remove the applied coupon via the **`Remove`** pill to swap codes.
- **License Verification Privacy:** `POST /api/store/verify-license` returns `maskBuyerName()` (e.g., `P***** S****`) — never leaking buyer email/phone publicly. Includes a 4-step **YouTube Copyright Claim Dispute Guide**.
- **Protected Downloads:** `GET /api/store/download/[licenseId]` verifies buyer ownership (or `SUPER_ADMIN`), `order.status === "PAID"`, `!isRevoked`, and `downloadCount < maxDownloads`, then atomically increments `downloadCount` and redirects to the protected file URL.
- **Character Sheet Framing:** `StoreAssetCard` and `/store/shop/[slug]` render `CHARACTER_RIG`, `BUNDLE`, and `ANIMATION_ASSET` with `object-contain` so heads/feet are never cropped.
- **Subdomain Link Safety:** `STORE_PASSTHROUGH_PREFIXES` includes `/academy`, `/services`, `/contact`, and `StoreShell.tsx` uses `<Link prefetch={false}>` for cross-section links to prevent RSC prefetch `404`s.

---

## 4. Seeding Starter Assets (`prisma/seed-store-samples.ts`)

Seeds **6 verified portfolio-based sample Store Assets** (`VEY-HBG01`, `VEY-RIG01`, `VEY-RIG02`, `VEY-BND01`, `VEY-BG01`, `VEY-AN01`) + **`LAUNCH20`** (`20%` off coupon) idempotently:

```powershell
pnpm exec tsx prisma/seed-store-samples.ts
```

Store card thumbnails use shipped art under `/marketing/creative/*` (from `assets/creative` → `public/marketing/creative`). Re-run `npm run db:seed:store` (local) or `npm run db:seed:store:prod` after changing `prisma/seed-store-samples.ts`.

Replace sample download URLs with real `.zip` / `.FLA` / `.PSD` links inside `/admin/store` before promoting paid traffic.

---

## 5. Creator profile applications (voice / script)

Public applications **do not** create `contact_inquiries` rows. They land in `creator_applications` (`CreatorApplication`) after optional profile photo upload.

| Route | Purpose |
|-------|---------|
| `POST /api/store/creators/avatar` | JPEG/PNG/WebP ≤512KB → `media_assets` slug |
| `POST /api/store/creators/apply` | JSON body + `avatarMediaSlug` → `PENDING` application |
| `GET /api/admin/creator-applications` | Admin list (`requireAdmin`) |
| `POST /api/admin/creator-applications/[id]/publish` | Creates `voice_artists` or `script_writers`, sets `PUBLISHED` |
| `POST /api/admin/creator-applications/[id]/reject` | Sets `REJECTED` when still `PENDING` |

UX: `/store/creators/apply` hub → `/store/voice-artists/apply` or `/store/script-writers/apply`. Admin **Creator profiles** tab publishes to `/store/creators`. **Contact** on cards → `/contact?studio=creative&inquiryType=hire_creator`.

---

## 6. Contact Attribution
- **Technology Studio:** `+91 74711 78742` (`https://wa.me/917471178742`)
- **Creator Studio & Store:** `+91 88158 28455` (`https://wa.me/918815828455`)
