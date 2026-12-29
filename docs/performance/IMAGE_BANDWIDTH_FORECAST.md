# Image Bandwidth & Storage Forecast — ImageKit Free Plan

## Free Plan Limits

- **Monthly Bandwidth:** 20 GB (20,480 MB)
- **Fixed Media Library Storage:** 3 GB (3,072 MB)

## Storage Assessment (Measured from `scripts/images/audit-images.ts`)

| Metric | Value | % of 3 GB Free Plan |
|--------|-------|---------------------|
| Total images in `public/` | 718 files (117.97 MB / 123,699,265 bytes) | — |
| Category A (Kept local) | 574 files (12.06 MB) | 0% (hosted on Vercel) |
| Category B (Eligible for ImageKit) | 144 files (105.91 MB) | 3.45% |
| Category B Unique (SHA-256 deduplicated) | 141 files (100.89 MB) | **3.28%** |

**Remaining storage headroom:** ~2.90 GB (96.7% free).

## Estimated Bandwidth Consumption (Estimates — Not Production Data)

> **Note:** Exact live transfer bytes must be measured after ImageKit uploads are live. The table below uses conservative **target preset budgets** (not claimed measurements).

Assumed typical optimized ImageKit transfer per cold page view: **~0.85 MB** (warm cache reduces CDN bandwidth further via browser cache).

| Monthly Page Views | Estimated Cold Transfer (@ 0.85 MB/view) | % of 20 GB Free Tier | Estimated Warm/Mixed (~50% cache hit) |
|-------------------|------------------------------------------|----------------------|---------------------------------------|
| 1,000 | ~0.85 GB | 4.3% | ~0.43 GB (2.1%) |
| 5,000 | ~4.25 GB | 21.3% | ~2.13 GB (10.6%) |
| 10,000 | ~8.50 GB | 42.5% | ~4.25 GB (21.3%) |
| 15,000 | ~12.75 GB | 63.8% | ~6.38 GB (31.9%) |
| 20,000 | ~17.00 GB | 85.0% | ~8.50 GB (42.5%) |

## Usage Monitoring Thresholds

Check usage manually in the [ImageKit Dashboard](https://imagekit.io/dashboard) (no expensive background polling or cron jobs):

- **60% (12 GB)** — Normal monitoring
- **75% (15 GB)** — Investigate heavy assets & top routes
- **85% (17 GB)** — Reduce optional decorative media / tighten quality presets
- **95% (19 GB)** — Flip `NEXT_PUBLIC_IMAGEKIT_ENABLED="false"` to fall back safely to local origin
