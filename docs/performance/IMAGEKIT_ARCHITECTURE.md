# ImageKit Hybrid Architecture — Veyomint

## Design Goals

- **Zero additional infrastructure cost** (ImageKit Forever Free Plan: 20 GB/mo bandwidth, 3 GB storage).
- **Zero breakage** when ImageKit is disabled, unconfigured, rate-limited, or unavailable.
- **No double optimization** between Vercel Image Optimizer and ImageKit CDN.
- **No unnecessary dependencies** (custom lightweight URL builder, loader, and HMAC-SHA1 auth using Node `crypto`).

## Hybrid Asset Classification

| Category | Storage | Examples |
|----------|---------|----------|
| **A — Keep Local** | `public/` on Next.js / Vercel | Logos, favicon, `og-image.png`, `banner.png`, 317 SVGs (tech/creative/tool icons), badges, placeholders (`public/images/placeholders/*.svg`), GIFs |
| **B — Migrate to ImageKit** | ImageKit Media Library (`veyomint/...`) | Secondary heroes, carousels, portfolio stills, character previews, product screenshots, team photos, blog images (144 files / 141 unique / ~101 MB) |
| **C — Never Public** | Protected server storage / never in public CDN | Private customer documents, paid downloadable products, source archives, credentials, videos, audio |

## Module Structure

```text
src/
  types/image.ts                        # Shared presets, props, metadata types
  lib/imagekit/
    config.ts                           # Safe public vs server-only config reader
    image-presets.ts                    # Standardized width/quality/crop presets
    image-validation.ts                 # Magic-byte MIME, dims, path normalization
    image-url.ts                        # Deterministic tr= URL builder & srcSet
    image-loader.ts                     # Lightweight Next.js ImageLoader
    image-upload.server.ts              # Server-only upload + HMAC-SHA1 auth
  components/shared/
    ImageWithFallback.tsx               # Minimal client boundary (bounded fallback)
    OptimizedImage.tsx                  # RSC-compatible centralized image component
  app/api/admin/media/
    route.ts                            # Admin upload (ImageKit when enabled, DB fallback)
    auth/route.ts                       # Short-lived HMAC-SHA1 upload auth (requireAdmin)
public/images/placeholders/             # 7 tiny (<1 KB) dark-theme SVG placeholders
scripts/images/
  audit-images.ts                       # Read-only audit + SHA-256 duplicate detection
  migrate-to-imagekit.ts                # Dry-run by default migration + resume manifest
  verify-imagekit-images.ts             # Lightweight HEAD verification
```

## Transformation Presets

| Preset | Max Width | Bucket Widths | Quality | Crop | Target Max KB |
|--------|-----------|---------------|---------|------|---------------|
| `hero-desktop` | 1920 | 640, 1080, 1440, 1920 | 82 | `at_max` | 350 KB |
| `hero-mobile` | 768 | 390, 480, 640, 768 | 78 | `at_max` | 150 KB |
| `carousel` | 1600 | 640, 960, 1200, 1600 | 80 | `at_max` | 250 KB |
| `course-thumbnail` | 800 | 400, 640, 800 | 78 | `at_max` | 120 KB |
| `product-thumbnail` | 600 | 320, 480, 600 | 78 | `at_max` | 100 KB |
| `portfolio` | 1200 | 480, 800, 1200 | 82 | `at_max` | 200 KB |
| `team-profile` | 500 | 160, 320, 500 | 78 | `maintain_ratio` | 70 KB |
| `testimonial` | 200 | 96, 160, 200 | 75 | `maintain_ratio` | 30 KB |
| `blog-thumbnail` | 1200 | 480, 800, 1200 | 80 | `at_max` | 150 KB |
| `background` | 1920 | 768, 1280, 1920 | 78 | `at_max` | 300 KB |

All transformation URLs are deterministic (`tr=f-auto,q-<q>,w-<bucket>,c-<crop>`) with **no timestamps or random cache-busting query params** to maximize ImageKit CDN cache hit rate.

## ImageKit Folder Structure

```text
veyomint/
  home/{hero,carousel,banners,sections}/
  technology/{services,projects,case-studies}/
  creative/{illustrations,portfolio,banners}/
  academy/{courses,thumbnails,instructors}/
  store/{products,thumbnails,characters,backgrounds,previews}/
  blog/{thumbnails,content}/
  company/{team,testimonials,clients}/
  shared/{promotional,marketing}/
```
