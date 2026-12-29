# Image Security Controls — Veyomint

## Implemented Controls

1. **Private Key Isolation**
   - `IMAGEKIT_PRIVATE_KEY` is never prefixed with `NEXT_PUBLIC_`.
   - `getImageKitServerConfig()` throws if accidentally invoked in a browser context.
   - `getImageKitPublicConfig()` never returns `privateKey`.

2. **Admin Authorization & Short-Lived Upload Auth**
   - `POST /api/admin/media` and `POST /api/admin/media/auth` both call `requireAdmin()` on the server.
   - `/api/admin/media/auth` generates HMAC-SHA1 signatures expiring in **5 minutes** (`expire = now + 300s`).
   - Upload folders are restricted to an explicit server-side allowlist (`team`, `testimonials`, `courses`, `products`, `portfolio`, `blog`, `banners`, `shared`).

3. **File Validation (Magic Bytes, Not Headers)**
   - Both `detectImageMimeFromBytes()` and `validateImageUploadBytes()` inspect actual binary magic bytes.
   - Allowed types: **PNG, JPEG, WebP** only.
   - **Blocked:** SVG uploads, videos, arbitrary binaries, files > 4 MB (ImageKit path) or > 512 KB (DB fallback), and dimensions > 4096 px.
   - Filenames are sanitized to lowercase kebab-case before upload.

4. **Strict Remote Image Allowlist**
   - `next.config.ts` `images.remotePatterns` permits **only** HTTPS `ik.imagekit.io` and the exact configured `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` hostname — no wildcards.

5. **Audit Logging**
   - Successful admin uploads record `IMAGEKIT_ASSET_UPLOADED` or `MEDIA_ASSET_UPLOADED` in `AdminAuditLog`.

6. **No Private / Paid Assets on Public CDN**
   - Category C assets (customer docs, paid downloads, credentials, videos, audio) are excluded from ImageKit scripts and delivery helpers.
