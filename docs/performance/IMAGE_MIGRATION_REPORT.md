# Image Migration Report — Veyomint

- **Date:** 2026-12-29
- **ImageKit Account:** `veyomint` (`veyomint@gmail.com`) — ID `qezvvqgyq`
- **Delivery Endpoint:** `https://ik.imagekit.io/qezvvqgyq`
- **Plan:** Forever Free Plan (20 GB/mo bandwidth, 3 GB storage)
- **Manifest:** [reports/imagekit-manifest.json](./reports/imagekit-manifest.json)

## Execution Totals (Actual Verified Run)

| Metric | Value |
|--------|-------|
| Total images audited in `public/` | 718 (117.97 MB) |
| Kept locally (Category A) | 574 (12.06 MB) |
| Eligible for ImageKit (Category B) | 144 (105.91 MB) |
| **Uploaded to ImageKit** | **141 unique (100.89 MB = 3.28% of 3 GB)** |
| **Exact SHA-256 duplicates skipped** | **3** |
| **Upload failures** | **0** |
| **URL verification (`?tr=f-auto,q-82,w-1200,c-at_max`)** | **141 / 141 (`200 OK`, 0 failed)** |
| Local files deleted | **0 (all originals preserved as fallback)** |

## Real Measured Savings Sample

- `veyomint/creative/portfolio/premanand-scene.jpg`
  - Original size: `1,751,368` bytes (`1,710 KB`, >25.0 MP — bare URL returns `400 ELIMIT`)
  - Transformed (`?tr=f-auto,q-82,w-1200,c-at_max`): `187,273` bytes (`183 KB`, `200 OK`)
  - Savings: **89.3% smaller**
  - Cache header: `public, s-maxage=31536000, max-age=31536000, must-revalidate` (1 year)

## Next Step for Production (Vercel)

Add these 5 variables in Vercel Project Settings (do **not** deploy without approval):
- `NEXT_PUBLIC_IMAGEKIT_ENABLED=true`
- `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/qezvvqgyq`
- `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY=public_rcmXTMohZufHAQQb/jG3tryOYuY=`
- `IMAGEKIT_PRIVATE_KEY=<copy from local .env — server-only>`
- `NEXT_PUBLIC_IMAGEKIT_FOLDER_PREFIX=veyomint`
