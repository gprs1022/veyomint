# ImageKit Setup Guide — Veyomint

This guide documents how to enable ImageKit on the **Forever Free Plan** (20 GB monthly bandwidth, 3 GB storage, images only — no videos).

## 1. Environment Variables

Add the following variables to `.env` (local) and Vercel Project Settings (production / preview):

```env
# Feature flag — keep "false" until assets are uploaded & verified
NEXT_PUBLIC_IMAGEKIT_ENABLED="false"

# Public delivery endpoint (from ImageKit Dashboard → Developer Options)
NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT="https://ik.imagekit.io/<your-imagekit-id>"

# Public API key (safe for browser auth params)
NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY="public_<your-key>"

# Private API key — STRICTLY SERVER-ONLY (never prefix with NEXT_PUBLIC_)
IMAGEKIT_PRIVATE_KEY="private_<your-key>"

# Root folder inside ImageKit Media Library
NEXT_PUBLIC_IMAGEKIT_FOLDER_PREFIX="veyomint"
```

## 2. Step-by-Step Activation

1. Sign in to [ImageKit Dashboard](https://imagekit.io/dashboard) with `veyomint@gmail.com`.
2. Confirm the account is on the **Forever Free Plan** (20 GB bandwidth / 3 GB storage).
3. Copy **URL endpoint**, **Public key**, and **Private key** into `.env` (never commit `.env`).
4. Run the **dry-run** migration first (safe, zero uploads):
   ```bash
   npx tsx scripts/images/migrate-to-imagekit.ts
   ```
5. Review `docs/performance/reports/imagekit-manifest.json` and confirm quota (`3.28% of 3 GB` for the initial 141 unique Category B images).
6. After explicit authorization, run the upload:
   ```bash
   npx tsx scripts/images/migrate-to-imagekit.ts --execute
   ```
7. Verify every uploaded URL:
   ```bash
   npx tsx scripts/images/verify-imagekit-images.ts
   ```
8. Switch `NEXT_PUBLIC_IMAGEKIT_ENABLED="true"` in staging/local first, smoke-test routes, and only then enable in production.

## 3. Current Status (2026-12-31)

- **Account & live endpoint verified:**
  - ImageKit ID: `qezvvqgyq`
  - URL Endpoint: `https://ik.imagekit.io/qezvvqgyq`
  - Folder prefix: `/veyomint/` (all migrated assets live under `/veyomint/...`, not at the Media Library root)
  - Public Key: configured in `.env`
  - Private Key: configured in `.env` (server-only, never committed)
  - Plan: Forever Free Plan (20 GB/mo bandwidth, 3 GB storage)
- **Live CDN verification (`npx tsx scripts/images/verify-imagekit-images.ts`):**
  - `141` unique Category B images uploaded and verified (`ok=141, failed=0`) with `?tr=f-auto,q-82,w-1200,c-at_max`.
  - `3` `skipped_duplicate` local paths (`/products/road-rush/screenshot-1.png`, `/products/road-rush/screenshot-2.png`, `/marketing/home/division-creative-studio.jpg`) are mapped via `DUPLICATE_ASSET_ALIASES` in `src/lib/imagekit/image-url.ts` to their already-uploaded ImageKit files so they never 404.
- **Delivery enabled:**
  - `NEXT_PUBLIC_IMAGEKIT_ENABLED="true"` is active in local `.env`.
  - Category B public pages, showcases, products, academy, portfolio, testimonials, and hero/background components now use `<OptimizedImage>` (preserving `fill`, `sizes`, `priority`, and `alt`).
  - Category A local-only assets (`/logo.png`, `/favicon.png`, SVGs, placeholders, tool icons) and `/api/media/*` remain local and are never rewritten.
- **Important reminder:** Because `NEXT_PUBLIC_*` environment variables are embedded at startup/build time, always **restart `next dev`** locally or **redeploy on Vercel** after changing `NEXT_PUBLIC_IMAGEKIT_ENABLED` or `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT`.
- `.env.example` keeps empty placeholders (zero secrets committed).
