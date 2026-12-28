# 21 — Technology Landing Visual Pass (`IMP-019b`)

**Trigger:** Reference hero (cinematic humanoid + engineer) + dual-row logo marquee (pause on hover).  
**Problem:** Play Store / in-app **screenshots** on the landing feel cluttered; screenshots belong on `/products/*` only.

## Locked rules

| Area | Do | Don’t |
| --- | --- | --- |
| Hero | Full-bleed `vision-engineer-humanoid-precision.jpg`, left gradient, copy + CTAs | Phone chrome, KagazGo UI screenshot |
| Product proof | Text link + **Featured work** story + **Built by** icons | Screenshots, feature graphics, marketing banners with UI |
| Services bento | Studio art (`ai-humanoid-studio-emerald`, `ai-showcase-robot-computer-vision`) or dot panels | `/products/**/screenshot*`, `og-image`, `banner.png` |
| Marquee | Two rows, muted pills, **hover/focus pause**, edge fade (Webflow-style) | Noisy bordered boxes per row |
| Vision §7 | Same vision JPG (below fold) | Reuse hero asset as second huge crop (optional smaller) |

## Implementation checklist

- [x] `TechnologyStudioHero` — cinematic layout, copy: *Software built for real work.*
- [x] Hero stack dock — compact engineering pill strip (reference lower-right)
- [x] `TechnologyServicesBento` — remove all product screenshots
- [x] `KagazGoFeaturedWork` — copy-only case study; CTAs → `/products/kagazgo`
- [x] **Removed** `BuiltByVeyomintStrip` from `/services/technology` (product proof → Featured work + `/products/*`)
- [x] `TechnologyDualMarquee` — **immediately under hero** (attached bar) + hover/focus pause
- [ ] WebP/AVIF pass (optional)
- [ ] Replace text pills with **approved client logos** when CMS has 6+ logos

## Verification

- `npm run typecheck` + `npm test`
- Browser: hero readable @ 360px; no screenshot assets in network tab for `/services/technology`
- `prefers-reduced-motion`: static wrapped pills

*Parent: [19-TECHNOLOGY-LANDING-MASTER-PLAN.md](./19-TECHNOLOGY-LANDING-MASTER-PLAN.md) · [20-TECHNOLOGY-LANDING-IMPLEMENTATION-PLAN.md](./20-TECHNOLOGY-LANDING-IMPLEMENTATION-PLAN.md)*