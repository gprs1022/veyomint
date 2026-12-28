# 05 — Clean Canonical Seed Data (Audited from `D:\gprstech`)

This document defines the **verified, de-duplicated, anti-slop seed dataset** to populate PostgreSQL via `prisma/seed.ts`.

## What Was Cleaned Up From `D:\gprstech`
1. **Removed duplicate & synthetic team entries:** `D:\gprstech/src/content/team.ts` listed founder Pradeep Singh three separate times under duplicate IDs alongside unverified/placeholder collaborators. The clean seed retains only verified founder/studio leadership data (`Pradeep Singh`), with Admin CMS support to add real collaborators later.
2. **Normalized domain & contact references:** Standardized website URLs to `https://veyomint.com` and support/contact addresses, while preserving authentic live Google Play package IDs (`com.gprstech.*`) and verified public social profiles (`ToonAcharya`, `gprspradeep.netlify.app`, etc.) where required.
3. **Excluded unreleased/private client drafts:** Items marked `publishable: false` (such as `segv-tours-app`) remain excluded unless explicitly approved.

---

## 1. Brand & Contact Settings (`site_settings`)

- **Brand Name:** Veyomint
- **Domain:** `https://veyomint.com`
- **Positioning:** Technology Company & Creator Studio
- **Tagline:** `Technology × Creativity × Growth`
- **Supporting Line:** `From Idea to Impact`
- **Core Story:** `Idea -> Product -> Story -> Growth`
- **Founder:** Pradeep Singh (`gprspradeep`) — Founder, Software Engineer & Creative Director
- **Primary Contact:**
  - Email: `veyomint@gmail.com`
  - WhatsApp Display: `+91 74711 78742` (`917471178742`)
- **Verified Social / Reference Links:**
  - Founder Portfolio: `https://gprspradeep.netlify.app`
  - YouTube (Creative Studio Reference): `https://www.youtube.com/@ToonAcharya`
  - YouTube (Tech Channel): `https://www.youtube.com/channel/UC5hKj1j7CC6n9o6O9BVeGZw`
  - LinkedIn: `https://www.linkedin.com/company/gprstech`
  - X: `https://x.com/gprstech`

---

## 2. Services Seed (`services`)

### Technology Studio (`studio: 'TECHNOLOGY'`)
1. **Mobile App Development** (`mobile-app-development`) — Flutter & native Android/Kotlin applications, offline SQLite/Firebase sync, store-ready builds.
2. **Websites & Web Applications** (`websites-and-web-apps`) — Next.js, TypeScript, PostgreSQL full-stack platforms, SEO, and responsive dashboards.
3. **Custom Software & Internal Tools** (`custom-software`) — Role-based admin portals, API integrations, and automated operational workflows.
4. **UI/UX & Product Design** (`ui-ux-product-design`) — Wireframing, Figma prototypes, and scalable design systems.
5. **Practical AI & Automation** (`practical-ai-automation`) — Gemini/LLM integrations, webhook pipelines, and practical business automation.
6. **Maintenance & Code Improvements** (`maintenance-and-improvements`) — Refactoring, SDK upgrades, performance audits, and bug resolution.

### Creator Studio (`studio: 'CREATIVE'`)
1. **2D Animation & Storytelling** (`2d-animation`) — Character-driven 2D animation, narrative shorts, sound-synced production.
2. **3D Animation & Modeling** (`3d-animation`) — Blender 3D character staging, environments, and product animation.
3. **Motion Graphics & Explainers** (`motion-graphics`) — Product demos, UI motion explainers, and social/ad creatives.
4. **Video Editing & Channel Production** (`video-editing`) — Long-form YouTube editing, Shorts/Reels pacing, thumbnails, and audio mastering.

---

## 3. Verified Live Products Seed (`products`)

> **Important:** Keep existing slugs and privacy/support routes (`/products/[slug]/privacy`, `/products/[slug]/support`) intact because these URLs are referenced by Google Play Store listings.

1. **`balloon-kingdom`** — *Balloon Kingdom: Pop & Learn*
   - Package ID: `com.gprstech.ballonpop` | Category: `game` | Status: `live` (`android`)
   - Key Attributes: COPPA & Google Play Families compliant, 100% offline, zero personal data collected, Sensory & Calm Mode, math-gated parent controls.
2. **`block-puzzle`** — *Block Puzzle: Grow Trees*
   - Package ID: `com.gprstech.blockpuzzle` | Category: `game` | Status: `live` (`android`)
   - Key Attributes: Offline wooden block puzzle + Garden Bloom seed progression, AdMob & Google Play Services declared in privacy policy.
3. **`road-rush`** — *Road Rush: Ride Delhi NCR*
   - Package ID: `com.gprstech.roadrush` | Category: `game` | Status: `live` (`android`)
   - Key Attributes: Delhi NCR highway racing (20 mission challenges, CPU duels, endless mode), offline capable.
4. **`kagazgo`** — *KagazGo: PDF Scanner & Tools*
   - Package ID: `com.gprstech.kagazgo` | Category: `utility` | Status: `live` (`android`)
   - Key Attributes: 100% on-device Google ML Kit scanner, ID Card mode, KYC anti-fraud watermark, exact-KB PDF compression, PDF merge.

---

## 4. Verified Portfolio Projects Seed (`projects`)

1. **`veyomint-digital-platform`** (`websites`, `TECHNOLOGY`, `Internal Project`) — Veyomint dual-studio platform (`veyomint.com`).
2. **`the-sprs-mobile-platform`** (`apps`, `TECHNOLOGY`, `Founder Project`) — Native Android utility with indexed offline SQLite persistence.
3. **`mobimist-mobile-suite`** (`apps`, `TECHNOLOGY`, `Founder Project`) — Cross-platform Flutter + Firebase app.
4. **`career-charm-learning-platform`** (`apps`, `TECHNOLOGY`, `Founder Project`) — Student roadmap & milestone mobile app.
5. **`coffee-buz-cafe-experience`** (`apps`, `TECHNOLOGY`, `Concept or Experiment`) — Figma + Flutter ordering UI prototype.
6. **`toonacharya-creative-animation-showcase`** (`animation`, `CREATIVE`, `Founder Project`) — 2D/3D character animation & YouTube storytelling (`https://www.youtube.com/@ToonAcharya`).

---

## 5. Starter Veyomint Academy Courses Seed (`courses` — Sample Starter Catalog)

Marked as starter seed data so Pradeep can edit pricing, schedules, WhatsApp/Telegram invite URLs, and live class links directly from `/admin/academy`:

1. **`2d-character-animation-fundamentals`**
   - **Thumbnail:** `/marketing/academy/course-2d-cover.jpg` (canonical marketing art; UI also resolves via `getAcademyCourseCover`)
   - **Title:** 2D Character Animation & Storytelling Mastery
   - **Level:** Beginner to Intermediate | **Duration:** 8 Weeks • Live + Recorded
   - **Schedule Summary:** Mon, Wed, Fri • 8:00 PM IST
   - **Instructor:** Sandeep Singh (`ToonAcharya`)
   - **Starter Modules:** Storyboarding & Timing -> Character Rigging -> Lip Sync & Acting -> Sound Design & Final Export
   - **Post-Purchase Deliverables:** WhatsApp Community + Telegram Community + Regular Live Classes & Replays

2. **`3d-blender-creator-studio`**
   - **Thumbnail:** `/marketing/academy/course-3d-cover.jpg`
   - **Title:** 3D Animation Pipeline with Blender for Creators
   - **Level:** Beginner to Intermediate | **Duration:** 10 Weeks • Live + Recorded
   - **Schedule Summary:** Tue, Thu, Sat • 8:00 PM IST
   - **Instructor:** Sandeep Singh (`ToonAcharya`)
   - **Starter Modules:** Blender Modeling & Staging -> Character Rigging & Keyframing -> Lighting & Camera -> Compositing & YouTube Packaging
   - **Post-Purchase Deliverables:** WhatsApp Community + Telegram Community + Regular Live Classes & Replays
