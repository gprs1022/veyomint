# Product marketing banners (source art)

High-resolution banners for **Technology landing** and product pages. Not wired in code yet.

| File | Product | Intended use |
|------|---------|----------------|
| `kagazgo-marketing-banner.jpg` | **KagazGo** | `/services/technology` hero or **Featured work** wide visual; also social/OG candidates after crop |
| `zingqr-marketing-banner.jpg` | **ZingQR** (by Veyomint) | **Built by Veyomint** trust strip, second product proof, future `/products/zingqr` |

**Implementation:** Export WebP/AVIF to `public/marketing/products/` (or keep using existing `public/products/kagazgo/screenshot-*.png` for in-app UI chrome). Use `next/image` with explicit dimensions.

**Copy on KagazGo banner:** Closed-testing CTA (“12 Android Testers”) — show on site only while that program is active; otherwise crop or use screenshot mock without tester CTA.

**ZingQR:** No CMS product slug in repo yet; add seed/admin entry before publishing product page links.