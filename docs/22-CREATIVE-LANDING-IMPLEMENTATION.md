# 22 — Animation Studio landing (IMP-022)

**Route:** `/services/creative`  
**Source plan:** Cursor plan `creative_studio_landing` · HTML ref `Veyomint-Animation-Studio-Landing-Page.html`

## Section order

Hero (full-bleed) + attached `#tools` marquee → trust → bleed sections (`#creative-featured`, `#services`, `#pricing`, `#process`, vision, mid CTA) → `#character-vault` → `#channels` → testimonials → `#faq` → `#contact` · mobile sticky CTA

**Visual parity (IMP-024):** Matches Technology Studio — `tech-viewport-bleed`, `TechnologyRoboticBackdrop` + folklore art, `CreativePageSection` labels, glass cards (`backdrop-blur`), cinematic hero (`creative-studio-hero-*` in `globals.css`).

## Assets (`public/marketing/creative/`)

| File | Section |
|------|---------|
| `banyan-king-and-emerald-fate.jpg` | Hero (full-bleed) |
| `jungle-guru-and-boy-campfire.jpg` | Pricing bleed backdrop |
| `three-indian-animated-worlds.png` | Optional triptych if `CREATIVE_FEATURED_USE_SPRITE` |
| `crowned-king-*`, `banyan-king-*`, `lanternlit-*` | Featured card thumbnails (default) |
| `indian-village-character-development-sheet.jpg` | Services rigging tile |
| `lantern-storyteller-emerald-grove.gif` | Process (poster: lanternlit still) |
| `tools/*.svg` | Marquee software row |

Canonical sources: `assets/creative/`.

## Lead animator portfolio (external)

[`creative-studio.links.ts`](../src/modules/creative/creative-studio.links.ts) — [Sandeep Singh / Toon Acharya](https://sandeepsinghprotfolio.vercel.app/) linked from `#services` band and featured work row.

## Pricing source of truth

[`src/modules/creative/creative-pricing.data.ts`](../src/modules/creative/creative-pricing.data.ts) — YouTube AutoDraft / Basic / Premium / Pro matrix, comparison sections, policy notes.

## Animation enquiry wizard (IMP-023)

- **Routes:** `/contact?studio=creative` (full page) · `/services/creative#contact` (landing panel)
- **Frozen:** `TechnologyEnquiryPanel` unchanged; generic `ContactForm` for `studio=technology`, `inquiryType=hire`, academy, etc.
- **UI:** `CreativeEnquiryShell` + `CreativeAnimationEnquiryForm` (3 steps); art column uses all `CREATIVE_STUDIO_VISUALS` via `creative-enquiry.visuals.ts`
- **API:** `POST /api/inquiries` · `inquiryType: animation` · `metadata.creativeProjectType`, `metadata.creativeBrief`, `metadata.youtubePackageId` (optional)
- **Package prefill:** `?service=youtube-autodraft|basic|premium|pro` → `resolvePackageFromServiceSlug`
- **Tests:** `tests/creative-enquiry.test.ts`

## Verification

- `npm run typecheck`
- `npm test` (includes `tests/creative-pricing.test.ts`, `tests/creative-enquiry.test.ts`)
- Manual: 360 / 768 / 1440, wizard back/forward, package CTAs with `service=youtube-*`, hire flow still generic form