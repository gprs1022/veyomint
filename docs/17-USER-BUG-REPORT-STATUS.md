# 17 — User bug report status (2025-12-20)

Source: product bug/feature list (checkout, store UX, inquiries, creators).

| ID | Item | Priority | Status | Notes |
| --- | --- | --- | --- | --- |
| **01** | Checkout / payment “unexpected error” | Critical | **Pass (retest)** | `scripts/qa-store-checkout.mjs` → **HTTP 201**, Razorpay `order_*` with `rzp_test_…` keys. Stale cart IDs still return validation (not generic 500). |
| **02** | Story writer / voice artist listings | High | **Partial** | Apply forms + admin inquiry queue exist; **no** file upload or one-click approve→publish UI yet. Admins create live profiles via Store Manager API. |
| **03** | Missing store logo | Medium | **Fixed** | Store header uses `/logo.png`. |
| **04** | User profile not visible in store | High | **Fixed** | `AccountMenu` in store header (avatar **QB** + dropdown). Fixed client crash (`UserRole` enum → string literals). |
| **05** | Navigate back to veyomint.com | High | **Fixed** | Logo + “Veyomint.com” link → `/`; mobile menu includes main site. |
| **06** | Unified profile / account menu | High | **Improved** | `AccountMenu` on **main header** and **store**; role-based links (`/account`, `/store/account`, `/academy/profile`, staff portals). |
| **07** | Separate software vs creative inquiries | High | **Improved** | Homepage `#inquiry` tabbed forms + existing `/contact?studio=…`. Full Google Form field parity not cloned (reference link was inaccessible). |

## Verify locally

1. `buyer@veyomint.local` / `LocalDevOnly!2026` → add asset → `/store/checkout` (phone + terms).
2. Set Razorpay test keys → Pay should open Razorpay modal.
3. Store header: logo, account avatar, link to main site.
4. Homepage scroll to **#inquiry** → switch Software / Creative tabs.

## Still TODO (backlog)

- Admin UI: approve creator application → create `VoiceArtist` / `ScriptWriter` row.
- Profile photo **file** upload (S3/media pipeline), not URL-only.
- Creative inquiry: extra fields (audience, references file upload) aligned to [Google Form](https://forms.gle/PsZKmF4TYCj7yiWu8) once confirmed.
- Reuse `AccountMenu` styling on `store.veyomint.com` subdomain (middleware passthrough already shares cookies when `AUTH_COOKIE_DOMAIN` set).