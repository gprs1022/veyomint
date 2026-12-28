# 20 — Technology Landing Implementation Plan (`IMP-019`)

**Execution runbook** for [19-TECHNOLOGY-LANDING-MASTER-PLAN.md](./19-TECHNOLOGY-LANDING-MASTER-PLAN.md).  
**Route:** `/services/technology`  
**Tracking:** `IMP-019` in [QA-BUG-REPORT-HINGLISH.md](./QA-BUG-REPORT-HINGLISH.md)

| Field | Value |
| --- | --- |
| **Status** | Ready to implement |
| **Owner** | Engineering |
| **Estimated effort** | P0 ~2–3 dev days · P1 ~1.5 days · P2 ~2 days · Sprint 0 ~0.5 day |
| **Dependencies** | None blocking P0 except copying marketing images to `public/` |

---

## 0. Sprint 0 — Prep (before PR-A)

Do once; no user-visible change until PR-A merges.

| # | Task | Command / location | Done |
| --- | --- | --- | --- |
| S0-1 | Copy product banners to public (interim JPG OK; WebP in P2) | `public/marketing/products/kagazgo-marketing-banner.jpg` ← `assets/products/`; same for `zingqr` | ☐ |
| S0-2 | Note hero image strategy | Hero: **phone chrome + screenshot** OR **wide banner** — banner has closed-test CTA; use banner only in featured §4 or when CTA active | ☐ |
| S0-3 | (Optional) Add **ZingQR** product seed | `prisma/seed.ts` — slug `zingqr`, honest copy, Play Store URL when live; until then `productStatus: coming_soon`, strip links to `#` or hide | ☐ |
| S0-4 | Confirm KagazGo CMS row | Seed already has `kagazgo` + Play Store URL — verify `getPublishedProductBySlug('kagazgo')` locally | ☐ |
| S0-5 | Branch | `feat/imp-019-technology-landing` from `feat/design` or `main` per team norm | ☐ |

**Sprint 0 exit:** Images reachable at `/marketing/products/*.jpg`; products query returns KagazGo.

---

## 1. Dependency graph (implementation order)

```mermaid
flowchart TD
  S0[Sprint 0 assets]
  P0A[PR-A layout shell]
  P0B[PR-B copy + settings]
  P1A[PR-C enquiry + sticky]
  P2A[PR-D marquee AI vision]

  S0 --> P0A
  P0A --> P0B
  P0B --> P1A
  P0B --> P2A

  subgraph PR-A
    P0A --> T1[technology/page.tsx order]
    T1 --> T2[TechnologyTrustTop]
    T1 --> T3[TechnologyServicesBento]
    T1 --> T4[KagazGoFeaturedWork]
    T1 --> T5[Remove catalog from fold]
  end
```

Within **PR-A**, build in this order:

1. `TechnologyTrustTop` + `BuiltByVeyomintStrip` (needs `getPublishedProducts`)
2. `TechnologyServicesBento`
3. `KagazGoFeaturedWork` (+ `kagazgo-featured.data.ts` fallback)
4. Rewire `page.tsx` (drop `MarketingTrustBlocks` bundle, drop `TechnologyFeaturedCaseStudies` from main flow)
5. `TechnologyTestimonialsPreCta` (extract from `TestimonialsSection`)
6. Collapse catalog → `<details>` or link-only block

---

## 2. PR-A — P0 layout & proof (ship first)

**Goal:** 12-section **order** correct for sections **1–4, 8–12** (P2 sections stubbed or omitted).

### 2.1 Files to create

| File | Responsibility |
| --- | --- |
| `src/components/services/TechnologyTrustTop.tsx` | If `clientLogos.length >= 3` → `ClientLogoStrip`; else if metrics → `VerifiedMetricsStrip`; else `BuiltByVeyomintStrip` (KagazGo + ZingQR thumbnails/banners) |
| `src/components/services/BuiltByVeyomintStrip.tsx` | Lists published products with `studio: TECHNOLOGY` or slugs `kagazgo`, `zingqr` |
| `src/components/services/TechnologyServicesBento.tsx` | 2×2 bento: large **Custom Software & SaaS**, three smaller cards per master plan |
| `src/components/services/KagazGoFeaturedWork.tsx` | 2-col: image (`/marketing/products/...` or feature graphic) + Challenge/Built/Outcome |
| `src/components/services/TechnologyTestimonialsPreCta.tsx` | Wrap `TestimonialsSection`; `return null` if empty |
| `src/modules/technology/kagazgo-featured.copy.ts` | Static copy table from doc §4 (fallback if product null) |

### 2.2 Files to modify

| File | Change |
| --- | --- |
| `src/app/(public)/services/technology/page.tsx` | New section order; pass `products`, `marketingTrust`, `kagazgo` product |
| `src/components/marketing/MarketingTrustSections.tsx` | Export building blocks only; optional `MarketingTrustBlocks` unchanged for homepage |
| `src/components/services/TechnologyStudioSections.tsx` | Hero copy (PR-B can be same PR if small); delivery deliverables; engagement rename |

### 2.3 Page composition (target)

```tsx
// Pseudocode — final RSC structure
<TechnologyStudioHero availabilityPill={...} />
<TechnologyTrustTop logos metrics products={products} />
<TechnologyServicesBento />
<KagazGoFeaturedWork product={kagazgo} />
{/* P2: DualMarquee, AiShowcase, Vision — omit or null in PR-A */}
<TechnologyDeliveryProcess />
<TechnologyEngagementModels />
<TechnologyTestimonialsPreCta testimonials={...} />
<TechnologyFaqs />
<TechnologyEnquiryPanel v1 chips-only />  {/* or placeholder section with CTAs */}
<TechnologyConversionCta />  {/* merge into Enquiry in P1 if duplicate */}
```

### 2.4 Acceptance criteria (PR-A)

- [ ] Section order matches [doc 19 §2](./19-TECHNOLOGY-LANDING-MASTER-PLAN.md) for implemented blocks
- [ ] No horizontal scroll @ 360px / 1440px
- [ ] Built-by strip shows KagazGo (+ ZingQR when product published)
- [ ] Featured work links to `/products/kagazgo` and external Play Store when `playStoreUrl` set
- [ ] Testimonials render **only** before FAQ/CTA, not under hero
- [ ] Full catalog not visible without expand/link
- [ ] `npm run typecheck` + `npm test` green
- [ ] Browser smoke: load page, click primary CTA, click product link

### 2.5 Tests to add (PR-A)

| Test | File |
| --- | --- |
| `BuiltByVeyomintStrip` product filter (min 1, prefers technology slugs) | `tests/technology-landing.test.ts` |
| KagazGo copy fallback when product missing | same |

---

## 3. PR-B — P0 copy & CMS hooks

| # | Task | Detail |
| --- | --- | --- |
| B1 | Hero H1/sub/CTAs | Exact strings from doc 19 §4 |
| B2 | Hero visual | `next/image` `priority` on above-fold asset; `sizes` for lg column |
| B3 | Availability pill | Add `siteSetting` key `technology_studio` JSON: `{ availabilityLabel, expiresAt }` — Zod in `cms.types.ts`, admin optional later; **hide if expired** |
| B4 | `DELIVERY_STEPS[].deliverable` | New field: bullet shown under each stage |
| B5 | Engagement cards | Titles: Fixed-Scope Build, Ongoing Engineering, AI Automation Sprint + `whenToChoose` line |
| B6 | Update `IMP-019` checklist | QA doc: PR-A/B verified |

**Acceptance:** Metadata title/description unchanged or improved; one `<h1>`; logical `<h2>` order down page.

---

## 4. PR-C — P1 conversion

### 4.1 Sticky mobile bar

| Item | Spec |
| --- | --- |
| Component | `TechnologyStickyCtaBar.tsx` (`'use client'`) |
| Show when | `scrollY > heroBottom` && enquiry section not intersecting |
| Actions | Start a Tech Project (anchor `#tech-enquiry` or `/contact?studio=technology`) · WhatsApp tech studio number |
| a11y | `role="region"` `aria-label="Quick actions"`; 44px targets |

### 4.2 Two-step enquiry panel

**Step 1 chips**

| Chip group | Values |
| --- | --- |
| Building | `Web platform` · `Mobile app` · `Custom software` · `AI automation` · `Exploring options` |
| Timeline | `ASAP` · `1–3 months` · `3–6 months` · `Flexible` |

**Step 2 fields** — map to existing `createInquirySchema`:

| UI field | API field |
| --- | --- |
| Name | `name` |
| Email or WhatsApp | `email` and/or `phone` (require at least one contact) |
| Brief | `message` (min 10 chars) |
| — | `inquiryType`: `technology_project` |
| — | `metadata`: `{ studio: 'technology', buildType, timeline, sourcePath: '/services/technology' }` |

**Schema change:** extend `inquiryMetadataSchema` with optional `buildType`, `timeline` (strings, max 40). No migration if metadata stored as JSON on `Inquiry` already.

**Step 1 v1 (optional fast path):** `TechnologyEnquiryChips` links to  
`/contact?studio=technology&buildType=mobile_app&timeline=1-3_months` — contact page reads `searchParams` and prefills hidden fields.

### 4.3 Contact page prefill

| File | Change |
| --- | --- |
| `src/app/(public)/contact/page.tsx` | Parse `studio`, `buildType`, `timeline`, `service` from query; pass to form client component |

### 4.4 CMS logo upgrades (P1-6)

| Field | Type | UI |
| --- | --- | --- |
| `projectSlug` | optional string | Admin Logos & Trust |
| `opticalScale` | optional number 0.6–1.2 | Admin |
| Strip | ↗ icon when `projectSlug` set | `ClientLogoStrip` |

### 4.5 Acceptance (PR-C)

- [ ] Playwright: technology → fill micro-form → success state (or contact prefill)
- [ ] Sticky bar hidden at bottom enquiry
- [ ] Honeypot `website` still on form POST

---

## 5. PR-D — P2 motion & narrative

| # | Task | Notes |
| --- | --- | --- |
| D1 | WebP conversion | `assets/technology/*` + product banners → `public/marketing/**` |
| D2 | `technology-stack.data.ts` | Engineering row + AI row pill labels |
| D3 | `TechnologyDualMarquee.tsx` | CSS animation; `aria-hidden` duplicate; **Pause motion** button; `prefers-reduced-motion` static grid |
| D4 | `TechnologyAiShowcase.tsx` | 3 cards + toggle; image `ai-showcase-robot-computer-vision.webp` on card 1 |
| D5 | `TechnologyVisionSection.tsx` | Copy + `vision-engineer-humanoid-precision.webp` |
| D6 | Optional `TechnologyWhyUsTable.tsx` | Under delivery |
| D7 | Insert §5–7 into `page.tsx` between featured work and delivery |

**Tests:** reduced-motion → no `animate-marquee` class; pause button toggles `animation-play-state`.

---

## 6. Data & API matrix

| Section | Server function | Cache tag |
| --- | --- | --- |
| Trust logos | `getMarketingTrustSettings` + `selectPublishedMarketingTrust(..., 'TECHNOLOGY')` | `cms:marketing` |
| Built-by | `getPublishedProducts()` or filtered list | `cms:products` |
| KagazGo featured | `getPublishedProductBySlug('kagazgo')` | `cms:products` |
| Testimonials | same marketing trust | `cms:marketing` |
| Services bento | static | — |
| Enquiry POST | `POST /api/inquiries` (existing) | — |

---

## 7. Content ops (parallel track)

| Asset | Action | Owner |
| --- | --- | --- |
| KagazGo banner tester CTA | Crop or swap to screenshot when testing ends | Marketing |
| ZingQR product | Seed + Play Store when live | Product |
| Client logos 3–6 | Admin → Logos & Trust | Ops |
| Testimonials 2–3 | Admin with angles + bold phrase | Ops |
| Availability pill | Admin site setting | Ops |
| Calendly URL | Env var | Ops |

---

## 8. Verification matrix (sign-off)

| Check | P0 | P1 | P2 |
| --- | :---: | :---: | :---: |
| `typecheck` | ✓ | ✓ | ✓ |
| `npm test` | ✓ | ✓ | ✓ |
| `anti-slop-review` skill | ✓ | ✓ | ✓ |
| Browser 360px | ✓ | ✓ | ✓ |
| Browser 1440px | ✓ | ✓ | ✓ |
| Keyboard FAQ/enquiry | — | ✓ | ✓ |
| `prefers-reduced-motion` | — | — | ✓ |
| Playwright enquiry | — | ✓ | ✓ |
| Vercel preview LCP spot-check | — | — | ✓ |

---

## 9. Rollout

1. Merge PR-A+B to `feat/design`; QA manual on preview URL  
2. Production: ensure `marketing_trust` or Built-by fallback populated  
3. Do **not** enable closed-testing banner copy on KagazGo if program closed  
4. Update `IMP-019` → 🟢 per phase in QA doc  
5. Optional: `revalidatePath('/services/technology')` on admin marketing mutations (already on settings PUT)

---

## 10. Quick start (developer)

```text
1. Complete Sprint 0 checklist (§0)
2. git checkout -b feat/imp-019-technology-landing
3. Implement PR-A files in §2.1 order
4. npm run typecheck && npm test
5. npm run dev → http://localhost:3000/services/technology
6. PR-B copy → PR-C enquiry → PR-D motion
```

---

*Companion doc: [19-TECHNOLOGY-LANDING-MASTER-PLAN.md](./19-TECHNOLOGY-LANDING-MASTER-PLAN.md) (strategy & scope).*  
*Last updated: 2026-12-28.*