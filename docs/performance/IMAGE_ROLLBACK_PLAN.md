# ImageKit Rollback Plan — Veyomint

## Instant Zero-Deploy Rollback (Feature Flag)

If ImageKit hits bandwidth limits, latency spikes, or broken delivery:

1. Set `NEXT_PUBLIC_IMAGEKIT_ENABLED="false"` in Vercel Environment Variables (or local `.env`).
2. Trigger a redeploy (or restart `next start` locally).
3. Because **original local files in `public/` were never deleted**, every route immediately serves local images again with zero data loss.

## Admin Upload Rollback

- When `NEXT_PUBLIC_IMAGEKIT_ENABLED="false"` (or `IMAGEKIT_PRIVATE_KEY` is removed), `POST /api/admin/media` automatically falls back to storing uploaded PNG/JPEG/WebP files (≤ 512 KB) in PostgreSQL `MediaAsset` and returning `/api/media/<slug>`.
- `POST /api/admin/media/auth` returns `{ enabled: false }` safely.

## Code Rollback (if ever required)

Revert the ImageKit commit(s) cleanly via git — no database schema migrations were introduced, so rollback is completely non-destructive.
