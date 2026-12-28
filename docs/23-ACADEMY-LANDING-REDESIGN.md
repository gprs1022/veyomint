# 23 — Academy promotional landing (IMP-025)

**Routes:** `/academy`, `/academy/courses/[slug]` (marketing template; checkout/dashboard unchanged)

## Sections (`/academy`)

Technology-style shell: cinematic `AcademyStudioHero` + attached tools marquee → container (`#tracks`, `#instructor`, `#learning`) → bleed `#courses` → bleed `#vision` → `#faq` · Sandeep Singh = Animation instructor ([LinkedIn](https://www.linkedin.com/in/sandeep-singh-3a7297456/)).

## Data modules

| File | Role |
|------|------|
| `academy-tracks.data.ts` | Learning tracks (`available` / `planned`) |
| `academy-tools.data.ts` | Taught vs planned tool marquees |
| `academy-landing.data.ts` | How it works + homepage FAQ |
| `academy-course.marketing.ts` | Per-slug covers, outcomes, build brief, tools, FAQ |
| `academy.visuals.ts` | `public/marketing/academy/*` paths |

## Assets

`public/marketing/academy/` — hero, vision, tools desk reference, per-course covers.

## Verification

`npm run typecheck`, `npm test`, `npm run build`; manual: themes, reduced motion, marquee pause, checkout path.