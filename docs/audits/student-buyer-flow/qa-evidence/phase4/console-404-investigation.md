# Phase 4 — Console 404 investigation (P4-009)

**Source:** `qa-evidence/phase3-verify/phase3-browser-qa-results.json`  
**Symptom:** Three generic `Failed to load resource: the server responded with a status of 404` lines on  
`/academy/dashboard/2d-character-animation-fundamentals` while `hydrationErrors`, `pageErrors`, and `networkFailures` arrays were **empty** in the verifier export.

## Reproduction (2027-01-01)

Playwright `page.on("console")` on a fresh dev server did not re-classify URLs in the Phase 3 export (message text only).

## Assessment

| Hypothesis | Likelihood | Action |
|------------|------------|--------|
| Broken **lesson attachment / media** URLs in seed data | High | No app routing change; verify DB URLs when cleaning fixtures |
| Stale **dev chunk** after mixed `next build` + `next dev` | Medium | Use clean `.next` or separate ports (documented in Phase 2.1 / 3 reports) |
| Missing **application route** | Low | Course workspace compiles; HTTP 200; interactive island loads |

**Classification:** **Non-blocking / inconclusive without URL capture** — not suppressed in code. Re-run with CDP `Network.requestWillBeSent` logging if URLs must be proven in CI.

## Phase 4 code changes

None required for 404 until a specific missing static asset path is identified.