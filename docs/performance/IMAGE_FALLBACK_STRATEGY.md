# Image Fallback Strategy — Veyomint

## Fallback Chain (Strictly Bounded)

`ImageWithFallback.tsx` maintains a `stage` state counter that only increments forward — **infinite error loops are impossible**.

1. **Primary:** Optimized ImageKit URL (`tr=f-auto,q-...,w-...,c-...`) when `NEXT_PUBLIC_IMAGEKIT_ENABLED="true"`.
2. **Local Origin Fallback:** Original local path under `public/` (when available) or explicit `fallbackSrc` prop.
3. **Category Placeholder:** Lightweight dark-theme SVG under `/images/placeholders/<category>.svg` (`hero`, `course`, `product`, `portfolio`, `profile`, `testimonial`).
4. **Generic Placeholder:** `/images/placeholders/generic.svg`.

## Failure Modes Covered

| Failure Mode | Behavior |
|--------------|----------|
| `NEXT_PUBLIC_IMAGEKIT_ENABLED="false"` | Serves local path directly; zero ImageKit requests |
| Missing `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | Treated as disabled; serves local path |
| ImageKit CDN 404 / 429 / 5xx / bandwidth exhausted | Advances `stage` once to local origin fallback, then SVG placeholder |
| Empty or unsafe `src` (`javascript:`, `data:image/svg`) | Immediately renders category SVG placeholder |
| Deleted remote asset | Falls back cleanly without broken image icon or layout shift |
| Admin upload when ImageKit unconfigured | Automatically falls back to existing PostgreSQL `MediaAsset` storage (≤ 512 KB) |

Login, navigation, forms, and checkout remain 100% independent of ImageKit availability.
