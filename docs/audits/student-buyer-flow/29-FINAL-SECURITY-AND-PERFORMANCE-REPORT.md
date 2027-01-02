# 29 — Final Security & Performance Report

**Date:** 2027-01-02  
**Mode:** Read-only config + local production-mode probes.

---

## Security — authorization (runtime)

| Check | Result |
|-------|--------|
| Cross-user academy invoice | **PASS** (Phase 4 + P5 smoke) |
| Cross-user receipt | **PASS** (Phase 4) |
| Store download other user's license | **403/404** |
| Unauthenticated download API | **401** |
| Owned download redirect + body | **PASS** (nonempty image bytes) |
| Enrollment gate (`requireEnrolledStudent`) | **PASS** (Vitest workspace) |
| Admin / super-admin from student | **PASS** (Phase 15) |
| Rate limiting on login | **ACTIVE** — use stored Playwright cookies for bulk E2E |

No **P0** unauthorized data disclosure found in this pass.

---

## Payment & enrollment coverage

| Layer | Coverage |
|-------|----------|
| Unit (`billing.test.ts`, `store.test.ts`, `guards.test.ts`) | **PASS** 160 suite |
| Webhook signature invalid path | **PASS** (logged in tests) |
| Fixture PAID `Order` / `StoreOrder` | **Runtime billing UI only** — not gateway proof |
| Razorpay sandbox live checkout | **NOT VERIFIED** this pass |
| Production payment | **NOT AUTHORIZED** |

---

## Digital asset download

- API: `GET /api/store/download/[licenseId]` → owner check → atomic `download_count` → **302** to `http(s)` URL.
- Local QA: asset `downloadUrlOrKey` pointed to `/logo.png` via `scripts/qa-phase5-ensure-download-fixture.mjs` (resets `download_count`).
- **Production customer assets** remain admin-configured external URLs — not exercised here.

---

## Accessibility

| Area | Finding | Severity |
|------|---------|----------|
| Account profile labels | `AccountProfileClient` 9/9 associated | **Closed** (Gate C) |
| Academy profile name/phone | `StudentProfileClient` `htmlFor` added | **Closed** (Gate C) |
| Support form labels | `sr-only` + `htmlFor` on workspace form | **Closed** (Gate C) |
| Password visibility toggles | Present on settings | **OK** |
| Course workspace hydration | Client loader mitigates; root mismatch **not re-opened** | **P3** debt |
| Automated WCAG | **Not claimed** — no full axe pass |

---

## Performance (local `next start`, limitations apply)

| Signal | Observation |
|--------|-------------|
| Shared JS baseline | ~103 kB (build output) |
| Heavy marketing routes | `/` ~216 kB First Load JS |
| Academy dashboard | ~118 kB First Load JS |
| Billing / documents | ~107 kB |
| LCP / field data | **NOT MEASURED** — local only |
| DB N+1 | **NOT PROFILED** this pass |

Use post-deploy Lighthouse / `npm run perf:html-baseline` for trend comparison.

---

## Production configuration (names only)

| Item | Status |
|------|--------|
| `DATABASE_URL` / `DIRECT_URL` | Required; separate pool vs migrate |
| `SESSION_SECRET` / cookie | Required; HttpOnly session cookie |
| `AUTH_COOKIE_DOMAIN` | Set for production subdomain model |
| `RAZORPAY_*` | Required for live payments; not inspected |
| `NEXT_PUBLIC_GTM_ID` | Present in local `.env`; inlined at build |
| Security headers | Middleware + Next defaults (HSTS, X-Frame-Options, etc.) |
| Private routes `Cache-Control` | Set for academy billing/dashboard |
| Source maps | Follow Next production defaults |

No secrets printed. No config files modified.

---

## Logo preload (P5-008)

- **Cause:** `priority` on header logo on every page preloaded `/logo.png` even when LCP is not the logo (e.g. login).
- **Fix:** `priority={pathname === '/'}` in `HeaderNav.tsx`.
- Residual devtools hints on other routes: **monitor**; not a functional defect.