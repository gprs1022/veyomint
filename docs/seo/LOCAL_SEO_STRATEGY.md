# Veyomint — Local SEO Strategy (Delhi NCR & Madhya Pradesh)

> **Non-Negotiable Rule:** Never publish fabricated office addresses, virtual mailbox spoofs, fake phone numbers, fake Google Business Profiles (GBP), or synthetic reviews. Local signals must strictly reflect verified operational reality.

---

## 1. Geographic Priority Tiers

### Tier 1 — Primary Market: Delhi NCR
- **Focus Hubs:** **Noida** *(existing team footprint noted in Noida, UP)*, **Delhi NCR** (umbrella hub), **Gurugram**, **Delhi / New Delhi**
- **Extended NCR Service Coverage (Mentioned authentically inside Noida/Delhi NCR hubs unless genuine standalone demand & unique local content exist):** Greater Noida, Ghaziabad, Faridabad

### Tier 2 — Secondary Market: Madhya Pradesh
- **Focus Hubs:** **Madhya Pradesh** (state hub), **Indore**, **Bhopal**, **Satna** *(plus Jabalpur, Gwalior, Rewa, Ujjain, Sagar covered authentically as regional service areas)*
- **Regional Edge:** Lower commercial SERP difficulty than Gurugram/Bengaluru allows realistic Top-3 organic visibility with high-quality regional pages, transparent INR cost guides, and genuine service-area clarity.

---

## 2. Physical Office vs Service Area Implementation Rules

| Scenario | Correct Schema & Page Behavior | What Is Strictly Prohibited |
| :--- | :--- | :--- |
| **Verified Physical Office Exists** | Emit `LocalBusiness` / `ProfessionalService` JSON-LD with verified `PostalAddress`, `telephone`, `openingHoursSpecification`, embed verified Google Map, and link verified Google Business Profile (GBP). | Do not invent suite/floor numbers or list coworking addresses without active GBP eligibility. |
| **Remote / Service-Area Coverage Only** | Omit fake `streetAddress`; model `ProfessionalService` / `Organization` with `areaServed` (`AdministrativeArea` / `City`) arrays matching genuine regional delivery, and highlight relevant regional industries cleanly. | Do not create fake Map pins or claim walk-in offices in cities where none exist. |

---

## 3. Avoiding Doorway Pages (`/locations/*`)

Google's doorway page policy penalizes `/locations/[city]` pages that swap only the city name across identical copy. Every published `/locations/[slug]` page in PostgreSQL (`LocationPage` CMS table) **must** pass a 5-point uniqueness gate before switching from `DRAFT` to `PUBLISHED`:

1. **Regional Market Context:** Genuine business sectors served in that city (e.g., Noida/Gurugram SaaS & fintech; Indore/Bhopal SME commerce, manufacturing ERP & edtech; Satna/Rewa regional digitization).
2. **Tailored Core Service Selection:** Only surface services actively delivered in that market, linking cleanly to canonical `/services/[slug]`.
3. **Relevant Case/Product Proof:** Contextualize live apps, web platforms, or creative studio work without inventing fake local client names.
4. **3–5 Location-Specific FAQs:** Genuine answers on remote/on-site collaboration, INR billing/GST invoices, timelines, and post-launch support (marked up with `FAQPage` JSON-LD).
5. **Regional Conversion Flow:** Clear consultation CTA pre-tagging `/contact?location=<slug>` so inquiries track geographic demand cleanly.

---

## 4. NAP & Citation Consistency Checklist

1. Lock canonical business identity across `SiteSetting`, footer, `/contact`, Google Business Profile, LinkedIn, and directories:
   - **Brand Name:** `Veyomint`
   - **Canonical URL:** `https://veyomint.com`
   - **Official Email:** Confirm whether public contact updates from `gprspradeep@gmail.com` to a branded `contact@veyomint.com` / `hello@veyomint.com` (recommended before scaling citations).
   - **Phone / WhatsApp:** `+91 74711 78742`
   - **Socials:** `https://www.instagram.com/veyomint`, `https://www.linkedin.com/company/veyomint`
2. Target legitimate Indian & global citations (only after NAP and privacy/terms pages are locked): LinkedIn Company Page, Google Business Profile (eligible office only), Crunchbase, GitHub Organization, GoodFirms / Clutch / DesignRush, Startup India / MSME directories where registered.
