# Technology landing — art assets (pre-implementation)

Source copies for the **Veyomint Technology** master blueprint. Not wired in code yet.

When implementing, optimize for web (`webp`/`avif`), copy paths under `public/marketing/technology/`, and set explicit `width`/`height` in `next/image`.

| File | Intended section | Notes |
|------|------------------|--------|
| `ai-humanoid-studio-emerald.jpg` | **AI Automation Showcase** (section header or card backdrop) | Charcoal + emerald matches site tokens; AI vendor logos in frame — use as **styling reference** only; do not imply official partnerships unless contracted. |
| `vision-engineer-humanoid-precision.jpg` | **Our Vision** (section 7) | Engineer + humanoid at bench; left-side negative space for HTML copy. |
| `ai-showcase-robot-computer-vision.jpg` | **AI Automation** workflow card / demo visual | Inspection + monitor UI; pairs with “Trigger → Action → Outcome” copy. |

**Hero / Featured work** product proof: prefer [`../products/kagazgo-marketing-banner.jpg`](../products/kagazgo-marketing-banner.jpg) for wide banner; in-app chrome can still use `public/products/kagazgo/screenshot-*.png`. **ZingQR:** [`../products/zingqr-marketing-banner.jpg`](../products/zingqr-marketing-banner.jpg) for Built-by strip.

**Marquee tool icons:** Raster sources live in `assets/technology/tools/{slug}.png`. Run `npm run sync:technology-icons` to emit `{slug}.svg` (PNG embedded in SVG) under `assets/technology/tools/` and `public/marketing/technology/tools/`. The dual marquee loads **23** icons from category folders: `…/categories/engineering/` and `…/categories/ai/` — see `src/modules/technology/technology-stack.data.ts`. Icons are decorative stack labels, not partnership endorsements.

**Launch:** Do not present AI vendor logos as official partnership badges; keep marquee copy honest (tools we use, not “certified partner” claims).