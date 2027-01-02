# 34 — Independent Release Candidate Acceptance (`http://127.0.0.1:3101`)

**Date:** 2027-01-02  
**Mode:** Strictly read-only independent QA (no application code changes, no commits, no payments, no deployment).  
**Target server:** Fresh production server `npx next start -p 3101 -H 127.0.0.1` (port `3100` **not** used).  
**Evidence:**
- Playwright JSON: `docs/audits/student-buyer-flow/qa-evidence/rc-3101/rc-3101-results.json`
- Screenshots: `docs/audits/student-buyer-flow/qa-evidence/rc-3101/` (`home-1440.png`, `login-1440.png`, `academy-1440.png`, `academy-320px.png`, `academy-375px.png`, `academy-390px.png`, `store-1440.png`)
- Browser subagent (`RC-3101 Browser Verifier`) isolated unauthenticated check + recording

---

## 1. Acceptance Summary Matrix

| Check | Result | Evidence |
|---|---|---|
| Homepage `/` (1440×900) | **PASS** | HTTP `200`, `styled: true`, `overflow: false`, **61/61** requests `200` (`browser` subagent) |
| Login `/login` (1440×900) | **PASS** | HTTP `200`, `styled: true`, `overflow: false`, **53/53** requests `200` (`browser` subagent) |
| Academy `/academy` (1440×900) | **PASS** | HTTP `200`, `styled: true`, `overflow: false`, **61/61** requests `200`, header/footer intact |
| Store `/store` & `/store/shop` (1440×900) | **PASS** | HTTP `200`, `styled: true`, `overflow: false`, **63/63** requests `200` on `/store` |
| CSS & JS MIME types | **PASS** | `mimeAnomalies: []` (`0` invalid MIME responses under `/_next/static/`) |
| Client initialization / `ChunkLoadError` | **PASS** | `chunkLoadErrors: []` (`0`), `pageErrors: []` (`0`) |
| Unexpected app network errors | **PASS** | `unexpectedNetworkErrors: []` (`0` 4xx/5xx responses) |
| Hydration errors | **PASS** | `hydrationErrors: []` (`0` across public + auth routes) |
| Academy mobile `320px`, `375px`, `390px` | **PASS w/ Visual Note** | `0` horizontal overflow at all 3 widths; hero CTAs stacked full-width (`clipped: false`). **Visual note:** Privacy banner overlaps eyebrow pill / top hero line at `375×812` (`browser` subagent) |
| Logo preload warning (`P5-008`) | **PASS** | `logoPreloadWarnings: []` (`0` warnings on `/` and `/login`) |
| Unauthenticated redirects (5/5) | **PASS** | `/academy/dashboard`, `/academy/billing`, `/account/settings`, `/account/orders`, `/account/downloads` → `/login?callbackUrl=...` |
| Critical authenticated routes (7/7) | **PASS w/ Notes** | All returned HTTP `200`, `0` overflow, `0` hydration/chunk errors (see §3 notes for `nestedMains: 1` on `/store/account` & enrollment redirect) |
| Public test courses/assets | **NOTED (Low)** | `Razorpay Live Test` items visible on **both** `/academy` and `/store/shop` |
| Team LinkedIn URLs | **NOTED (Low)** | 7 LinkedIn links found on `/team`; first card points to `https://www.linkedin.com/company/gprstech` (verify intentional vs Veyomint URL) |

---

## 2. Academy Mobile Matrix (`320px` / `375px` / `390px`)

| Viewport | `scrollWidth` | `innerWidth` | Overflow | Primary Hero CTAs |
|---|---:|---:|---|---|
| `320px` | 320 | 320 | `false` | `288×48` (`top: 589`), `288×48` (`top: 649`), `clipped: false` |
| `375px` | 375 | 375 | `false` | `343×48` (`top: 544`), `343×48` (`top: 604`), `clipped: false` |
| `390px` | 390 | 390 | `false` | `358×48` (`top: 544`), `358×48` (`top: 604`), `clipped: false` |

**Visual finding (`browser` subagent, `375×812`):** The **Privacy & Analytics Preferences** banner is present on mobile and positioned near the top of the viewport, overlapping the `"Veyomint Academy"` eyebrow pill and the first line of the hero heading (`"Learn a skill."`).

---

## 3. Authenticated Route Acceptance (`student@veyomint.local`, single session)

| Route | HTTP | Final Path | `hasAuthWorkspace` | `nestedMains` | Overflow |
|---|---:|---|---|---|---|
| `/academy/dashboard` | `200` | `/academy/dashboard` | `true` | `0` | `false` |
| `/academy/dashboard/2d-character-animation-fundamentals` | `200` | `/academy/courses/2d-character-animation-fundamentals` | `false` | `0` | `false` |
| `/academy/billing` | `200` | `/academy/billing` | `true` | `0` | `false` |
| `/account` | `200` | `/account` | `true` | `0` | `false` |
| `/account/profile` | `200` | `/account/profile` | `true` | `0` | `false` |
| `/account/settings` | `200` | `/account/settings` | `true` | `0` | `false` |
| `/store/account` | `200` | `/store/account` | `true` | **`1`** | `false` |

**Notes:**
1. **`nestedMains: 1` on `/store/account`** — minor HTML landmark semantic issue (`<main>` inside `<main>`).
2. **`/academy/dashboard/2d-character-animation-fundamentals` → `/academy/courses/2d-character-animation-fundamentals`** — server-side enrollment guard redirected `student@veyomint.local` cleanly (no unauthorized workspace leak; indicates local enrollment state for that slug is currently inactive/changed).

---

## 4. Public Catalog Hygiene & Team LinkedIn URLs

- **Test items publicly visible:**
  - `/academy`: `academyTestCourseVisible: true` (`Razorpay Live Test` course option visible)
  - `/store/shop`: `storeTestAssetVisible: true` (`Razorpay Live Test` asset card visible)
- **Team page (`/team`) LinkedIn links (`7` total):**
  - `https://www.linkedin.com/company/gprstech` *(non-Veyomint company URL — confirm intentional)*
  - `https://www.linkedin.com/in/sandeep-singh-3a7297456/`
  - `https://www.linkedin.com/in/satyamgarg13/`
  - `https://www.linkedin.com/in/veerbahadur-sen-a70965221/`
  - `https://www.linkedin.com/in/vikas-dwivedi-668328227/`
  - `https://www.linkedin.com/in/nisha-chaurasiya-6a3097234/`
  - `https://www.linkedin.com/company/veyomint`

---

## 5. Follow-up (doc **35**)

Staging-prep code fixes address: mobile consent overlap (bottom anchor), `/store/account` nested `<main>`, Phase 4 enrollment fixture for course workspace, and catalog unpublish **plan** (PO approval before DB apply). See `35-STAGING-AND-PRODUCTION-GATE-REPORT.md`.

---

## 6. Staging Gates Still Pending

| Gate | Status | Reason |
|---|---|---|
| **Gate D — Razorpay test-mode E2E** | **PENDING** | Not executed in this read-only local pass |
| **Gate E — Registration / password recovery mail** | **PENDING** | Not executed (no live mail sink verified) |
| **Gate F — GTM consent staging visual QA** | **PARTIAL** | Local hero overlap fix landed; staging host still required |

---

## 7. Post–doc-35 engineering deltas (not a re-audit)

Historical rc-3101 JSON is unchanged. Subsequent **source-only** fixes (doc **35**):

| Item | rc-3101 | After fix (re-verify on staging) |
|------|---------|----------------------------------|
| `/store/account` nested `<main>` | `nestedMains: 1` | Expected `0` |
| Consent overlap @375×812 | Top banner vs eyebrow | Bottom anchor; P5-007 **PASS** locally |
| Course workspace redirect | No enrollment | Phase 4 fixture upserts **ACTIVE** enrollment |

---

## 8. Final Verdict

**CONTROLLED STAGING RELEASE: PASS** — Production build on `http://127.0.0.1:3101` serves valid CSS/JS MIME types, `0` `ChunkLoadError`, `0` hydration errors, `0` unexpected 4xx/5xx network errors, `0` `/logo.png` preload warnings, `0` mobile overflow at `320`/`375`/`390px`, and `5/5` unauthenticated redirects.  
**Staging deployment plan:** doc **35** §14 — **await PO approval**. **Production gates D, E, and F** remain **PENDING** on staging before public production cutover.
