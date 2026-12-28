# 19 — Technology Landing Master Plan (`/services/technology`)

**Status:** Planning — **execution runbook:** [20-TECHNOLOGY-LANDING-IMPLEMENTATION-PLAN.md](./20-TECHNOLOGY-LANDING-IMPLEMENTATION-PLAN.md)  
**Page goal:** Visitor samjhe Veyomint kya build karta hai, **live work** (KagazGo) dekhe, aur **enquiry** bhej sake.  
**Visual foundation:** Existing charcoal canvas, emerald CTA (`--accent-creative`), dotted texture — per [DESIGN.md](../DESIGN.md) and [07-PRODUCT-DESIGN-AND-UI-SYSTEM.md](./07-PRODUCT-DESIGN-AND-UI-SYSTEM.md).

**Visual pass:** [21-TECHNOLOGY-LANDING-VISUAL-PASS.md](./21-TECHNOLOGY-LANDING-VISUAL-PASS.md) (hero + marquee refs, screenshot ban on landing).

**Related assets (source):**

- [`assets/technology/`](../assets/technology/) — Vision / AI showcase art → `public/marketing/technology/`
- [`assets/products/kagazgo-marketing-banner.jpg`](../assets/products/kagazgo-marketing-banner.jpg) — KagazGo hero / featured wide visual
- [`assets/products/zingqr-marketing-banner.jpg`](../assets/products/zingqr-marketing-banner.jpg) — ZingQR + Built-by Veyomint strip  
**Supersedes (partially):** Landing layout for IMP-002/005/006/008–010 on this route — behavior retained, **section order and new blocks** defined here. Track as **`IMP-019`** in [QA-BUG-REPORT-HINGLISH.md](./QA-BUG-REPORT-HINGLISH.md) when work begins.

---

## 1. Locked product decisions (defaults)

| Topic | Decision |
| --- | --- |
| Hero product proof | **Cinematic studio visual** + text link to KagazGo — **no** in-app screenshots on landing |
| Featured work (v1) | **Single KagazGo** story (`Challenge → Built → Outcome`); platform case study secondary link only |
| Client logos empty | **Hide** trust row on landing — product proof only in **Featured work** + `/products/*` (no Built-by strip; matches redesign HTML) |
| Humanoid art | **§7 Vision** + **§6 AI showcase** only; never hero replacement |
| Marquee | Text pills; title **Platforms & technologies we build with**; pause control + `prefers-reduced-motion` |
| AI time savings | **Illustrative example** label unless backed by measured workflow |
| Availability pill | CMS/site setting; **hidden** when empty or stale |
| Full service catalog | **Removed from main scroll** → link to `/services` hub or collapsed `<details>` at page end |
| Production proof | No dummy stats/testimonials on `veyomint.com`; preview-only via env flag (optional) |

---

## 2. Target section order (12 blocks)

| # | Section | Primary component (planned) | Data source |
| --- | --- | --- | --- |
| 1 | Hero | `TechnologyStudioHero` (copy refresh) | Static + KagazGo paths from `public/products/kagazgo/` |
| 2 | Selected clients / Built by Veyomint | `TechnologyTrustTop` | `marketing_trust.clientLogos` **or** `getPublishedProducts()` fallback |
| 3 | Engineering services bento | `TechnologyServicesBento` | Static map + product screenshots |
| 4 | Featured work | `KagazGoFeaturedWork` | Product record + store URL from seed/CMS |
| 5 | Platforms, Tech & AI marquee | `TechnologyDualMarquee` | `technology-stack.data.ts` |
| 6 | AI automation showcase | `TechnologyAiShowcase` | Static workflows + optional JPG |
| 7 | Our vision | `TechnologyVisionSection` | Copy + `vision-engineer-humanoid-precision.webp` |
| 8 | Delivery approach | `TechnologyDeliveryProcess` (copy + deliverables column) | Static |
| 9 | Engagement models | `TechnologyEngagementModels` (rename cards) | Static |
| 10 | Testimonials | `TechnologyTestimonialsPreCta` | `marketing_trust.testimonials` |
| 11 | FAQ | `TechnologyFaqs` | Static (+ optional CMS later) |
| 12 | Project enquiry | `TechnologyEnquiryPanel` + existing footer | Inquiries API / contact |

**Remove from primary flow:** `MarketingTrustBlocks` as one blob; `TechnologyFeaturedCaseStudies` 4-up bento (demote to “More work” link or portfolio).

---

## 3. Implementation phases

### Phase P0 — Conversion path (ship first)

**Outcome:** Page no longer feels “basic”; KagazGo-led proof + clear enquiry path.

| ID | Task | Files / notes |
| --- | --- | --- |
| P0-1 | Recompose `technology/page.tsx` section order (table §2) | `src/app/(public)/services/technology/page.tsx` |
| P0-2 | Split trust: top = logos **or** Built-by strip; metrics optional | New `TechnologyTrustTop.tsx`; refactor `MarketingTrustSections.tsx` exports |
| P0-3 | Hero copy + caption per blueprint; optional availability pill | `TechnologyStudioSections.tsx` + site setting schema |
| P0-4 | Asymmetric **services bento** (1 large + 3 small) | New `TechnologyServicesBento.tsx`; retire equal grid on this page |
| P0-5 | **KagazGo featured work** 2-column | New `KagazGoFeaturedWork.tsx`; load product via `getPublishedProductBySlug('kagazgo')` |
| P0-6 | Delivery stage “what client gets” bullets | Extend `DELIVERY_STEPS` in `TechnologyStudioSections.tsx` |
| P0-7 | Rename engagement cards + “when to choose” lines | Same file |
| P0-8 | Move testimonials to §10; hide if 0 published | `TechnologyTestimonialsPreCta.tsx` |
| P0-9 | Collapse or relocate full catalog | Page: link row to `/services` + anchor list optional |
| P0-10 | Enquiry **v1**: chip presets → `/contact?studio=technology&…` query params | `TechnologyEnquiryPanel.tsx` (client); extend contact page to read params |
| P0-11 | Docs + `IMP-019` checklist row | This file + `QA-BUG-REPORT-HINGLISH.md` |

**P0 verification gate:**

- [ ] `npm run typecheck` + `npm test`
- [ ] Browser: mobile 360px, desktop 1440px — no horizontal overflow
- [ ] KagazGo hero + featured link to Play Store / product page works
- [ ] With 0 client logos: Built-by strip shows real products only
- [ ] With 0 testimonials: §10 absent (no placeholder quotes)
- [ ] `anti-slop-review` skill pass for security/states/brand

---

### Phase P1 — CRO polish

| ID | Task | Files / notes |
| --- | --- | --- |
| P1-1 | **Sticky mobile CTA bar** (Start project + WhatsApp); hide when enquiry in view | `TechnologyStickyCtaBar.tsx` + `IntersectionObserver` |
| P1-2 | **Two-step micro-form** on page (building + timeline chips → name + contact + brief) | Zod schema in `src/modules/inquiries/`; `POST` existing inquiry route |
| P1-3 | Preserve form state on back/retry; confirmation UI | Client component state + server action or API |
| P1-4 | **Book 15-min call** + SLA text (only if URL + ops sign-off) | Env `NEXT_PUBLIC_TECH_CALENDLY_URL` or hide |
| P1-5 | FAQ copy aligned to ownership/handover/engagement | `TECH_FAQS` array |
| P1-6 | CMS: `projectSlug` on client logos + ↗ affordance | `cms.types.ts`, admin Logos & Trust, `ClientLogoStrip` |

**P1 verification gate:**

- [ ] Keyboard: marquee N/A; enquiry chips and accordion focusable
- [ ] Playwright smoke: technology → contact/enquiry happy path
- [ ] No PII in client logs on failed submit

---

### Phase P2 — Motion, AI narrative, art

| ID | Task | Files / notes |
| --- | --- | --- |
| P2-1 | Convert `assets/technology/*.jpg` → `public/marketing/technology/*.webp` | Script or manual; document dimensions in README |
| P2-2 | `TechnologyDualMarquee` — CSS `translate3d`, mask fade, pause btn, reduced motion | New component + `technology-marquee.data.ts` |
| P2-3 | `TechnologyAiShowcase` — 3 flow cards + Manual/Automated toggle | Static content; label illustrative figures |
| P2-4 | `TechnologyVisionSection` — engineer image + HTML copy | `next/image` lazy below fold |
| P2-5 | Optional: **Why us** 3-column table (agency vs freelancer vs in-house) | New subsection under delivery |
| P2-6 | LCP pass: hero KagazGo `priority`; vision lazy | `next/image` sizes |

**P2 verification gate:**

- [ ] `prefers-reduced-motion`: marquees static grid
- [ ] Lighthouse/mobile LCP measured once on Vercel preview (target &lt; 1.5s internal, not marketed until measured)

---

## 4. Content spec (copy anchors)

### Hero

- **H1:** Software and AI built around how your business works.
- **Sub:** Web platforms, mobile apps, custom software, internal tools, AI workflows — scope, build, launch.
- **Primary CTA:** Start a Tech Project → `/contact?studio=technology`
- **Secondary:** View Our Work → `/portfolio/apps` or `/products`
- **Caption:** KagazGo · Android document tools · View product ↗

### KagazGo featured work

| Field | Copy direction |
| --- | --- |
| Headline | An Android toolkit for everyday PDF tasks |
| Challenge | One mobile workflow for common document tasks |
| What we built | Flutter app — only features verified in live build |
| Proof | In-house product · store link |
| Outcome | Shipped capabilities (no invented download metrics) |

### Engagement models (rename)

1. **Fixed-Scope Build** — defined MVP / site / app  
2. **Ongoing Engineering** — backlog + monthly capacity  
3. **AI Automation Sprint** — one workflow validated  

---

## 5. CMS & schema touchpoints

| Field | Model | Purpose |
| --- | --- | --- |
| `marketing_trust.clientLogos[]` | Site setting | §2 logos; add optional `projectSlug`, `opticalScale` |
| `marketing_trust.metrics[]` | Site setting | Fallback trust strip |
| `marketing_trust.testimonials[]` | Site setting | §10; add `engagementTag`, `highlightPhrase` |
| `technology_availability_pill` | Site setting (new key) | §1 hero pill text + expiry date |
| Products `kagazgo` | `Product` | Screenshots, Play Store URL for featured work |

No new Prisma tables required for P0–P2 unless enquiry needs structured `buildType` / `timeline` columns on `inquiries` (prefer JSON metadata column if already exists).

---

## 6. Module / file map (new & changed)

```
src/app/(public)/services/technology/page.tsx     # reorder, wire new sections
src/components/services/TechnologyStudioSections.tsx  # hero, delivery, engagement, FAQ, CTA
src/components/services/TechnologyServicesBento.tsx    # NEW
src/components/services/KagazGoFeaturedWork.tsx       # NEW
src/components/services/TechnologyTrustTop.tsx        # NEW
src/components/services/TechnologyTestimonialsPreCta.tsx # NEW
src/components/services/TechnologyEnquiryPanel.tsx  # NEW (P1 form)
src/components/services/TechnologyStickyCtaBar.tsx  # NEW P1
src/components/services/TechnologyDualMarquee.tsx   # NEW P2
src/components/services/TechnologyAiShowcase.tsx    # NEW P2
src/components/services/TechnologyVisionSection.tsx # NEW P2
src/modules/technology/technology-stack.data.ts       # NEW marquee + pillar tech pills
src/modules/technology/kagazgo-featured.data.ts     # NEW fallback copy if product missing
public/marketing/technology/*.webp                    # from assets/technology
tests/technology-landing.test.ts                    # pick/filter helpers, marquee reduced-motion class logic
docs/19-TECHNOLOGY-LANDING-MASTER-PLAN.md             # this file
```

**Deprecate on this page only:** `TechnologyFeaturedCaseStudies` as main proof (keep export for reuse on `/services` hub if needed).

---

## 7. Launch & compliance checklist

- [ ] All product/demo links return 200  
- [ ] Client logo usage has permission on file  
- [ ] Testimonials have written approval + name/role/company  
- [ ] No “partner” badges for Shopify/OpenAI/etc. without contract  
- [ ] AI vendor icons in **photos** do not appear as false partnership logos in UI  
- [ ] Reply-time / availability claims match ops reality  
- [ ] Legal review on enquiry data collection + privacy link  

---

## 8. Suggested PR sequence

1. **PR-A (P0):** Page reorder + trust split + bento + KagazGo featured + catalog collapse  
2. **PR-B (P0):** Hero/engagement/delivery copy + docs  
3. **PR-C (P1):** Enquiry panel + sticky bar + inquiry schema  
4. **PR-D (P2):** Marquee + AI showcase + Vision + WebP assets  

Each PR: typecheck, test, browser 360/1440, update `IMP-019` rows in QA doc.

---

## 9. Out of scope (this plan)

- Homepage duplicate of full marquee  
- Replacing KagazGo with humanoid in hero  
- Fake metrics for production  
- New Prisma “Creator” or case-study CMS redesign (use existing `Project` + `Product`)

---

*Last updated: 2026-12-28 — blueprint synced from product conversation.*