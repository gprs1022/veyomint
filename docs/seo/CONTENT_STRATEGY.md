# Veyomint — Content SEO, Topical Authority & AEO/GEO Strategy

> **Current Content Audit:** PostgreSQL holds services, 4 live Play Store products, 5+ Creative Studio animation series, FAQs, 2 published team profiles (+4 Super Admin drafts), and 2 Academy courses—but **`0` published blog posts** in [seed.ts](file:///d:/veyomint/prisma/seed.ts). Building authentic, experience-driven clusters in `/blog` is critical for capturing national & regional organic demand.

---

## 1. Content Hub & Spoke Cluster Architecture

Every cluster pairs a **commercial pillar page** (`/services/[slug]` or `/academy`) with **educational/comparison articles** (`/blog/[slug]`) that interlink bidirectionally:

### Cluster 1 — Mobile App & Flutter Engineering
- **Pillar:** `/services/mobile-app-development` + `/products` (proof via `KagazGo`, `Balloon Kingdom`, `Road Rush`, `Block Puzzle`)
- **Supporting Articles:**
  1. *How Much Does Mobile App Development Cost in India?* (INR budget tiers, Play Store compliance costs, maintenance)
  2. *Flutter vs React Native for Indian Startups* (engineering tradeoffs, OEM Android resilience, offline SQLite patterns)

### Cluster 2 — Full-Stack Web, SaaS & Regional Business Systems
- **Pillar:** `/services/websites-and-web-apps` + `/locations/delhi-ncr` + `/locations/madhya-pradesh`
- **Supporting Articles:**
  1. *How to Choose a Software Development Company in Delhi NCR* (technical due diligence, schema ownership, security checklist)
  2. *Website Development Cost in Noida and Gurugram* (transparent comparison: static brochure vs Next.js + PostgreSQL CMS portal)
  3. *Digital Transformation Opportunities for Businesses in Madhya Pradesh* (inventory/booking/admin portals replacing spreadsheets across Indore, Bhopal, Satna)

### Cluster 3 — AI Engineering & Operational Automation
- **Pillar:** `/services/ai-automation` *(or `ai-development`)*
- **Supporting Articles:**
  1. *AI Automation for Small Businesses in India* (lead routing, structured document extraction, WhatsApp/email triage)
  2. *How Businesses Can Use AI to Reduce Operational Costs Without Sacrificing Reliability* (Zod guardrails, deterministic fallbacks, audit logging)

### Cluster 4 — 2D/3D Animation Studio & Veyomint Academy
- **Pillar:** `/services/creative` + `/portfolio/animation` + `/academy`
- **Supporting Articles:**
  1. *Inside a 24 FPS 2D Animation Pipeline: From Script to Adobe Animate Rigging* (featuring verified breakdowns from *Scary Crow* and *RahasyaMayi Lakadhara*)
  2. *How Businesses Use Explainer Animations & Short-Form Video to Convert Software Buyers*

---

## 2. AEO (Answer Engine Optimization) & GEO (Generative Engine Optimization) Standards

To win **Google AI Overviews**, **ChatGPT Search**, **Perplexity**, **Microsoft Copilot**, and **Gemini** citations cleanly:

1. **Direct-Answer Lead Blocks:** Open informational articles and FAQ answers with a **40–60 word direct, factual answer** directly beneath the H1/H2 question before expanding into tables or nuance.
2. **Comparison Tables & Numbered Lists:** Use clean semantic `<table>`, `<ol>`, and `<ul>` structures (AI extractors parse tables reliably without needing JS).
3. **Verifiable Author & Entity Attribution:** Link every blog post to a real `TeamMember` author profile (`/team/[slug]`) with visible bio, specialization, and LinkedIn/Portfolio proof (`Person` schema + visible byline).
4. **Zero Hallucinated Proof:** Cite only verified architectural patterns, shipped Veyomint apps, and real studio case work—never invent fake client metrics or unverified statistics.

---

## 3. Editorial & E-E-A-T Pages Needed

- Expanded `/privacy` (GDPR / Indian DPDP transparency, Razorpay & Resend data handling, analytics consent)
- Dedicated `/terms` (client engagement terms, IP ownership, Academy enrollment & refund policy)
- Clear author attribution and `updatedAt` timestamps visible on every `/blog/[slug]` article.
