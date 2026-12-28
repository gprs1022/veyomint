# Dark-only UI — fix plan (`feat/design` / post-audit)

**Goal:** Site par **sirf dark mode** rahe — koi light toggle nahi, koi copy jo light mode promise kare nahi, docs aur tests aligned.  
**Source of truth:** [DESIGN.md](../DESIGN.md) (dark-only), [AGENTS.md](../AGENTS.md), `html[data-theme="dark"]` in `src/app/layout.tsx`, tokens in `src/app/globals.css`.  
**Related bug:** [REG-001](../BUGS.md#reg-001--homepage-how-we-work-still-advertises-lightdark-ui)

---

## Current state (already done on `3d4c81b`)

| Item | Status |
|------|--------|
| `ThemeToggle.tsx` removed | Done |
| `layout.tsx` → `data-theme="dark"` fixed | Done |
| Light CSS token block removed from `globals.css` | Done |
| E2E asserts `data-theme="dark"` | Done (`e2e/smoke.spec.ts`) |
| Production `veyomint.com` still shows old build + light toggle | **Deploy** `feat/design` → `main` |

---

## Phase 0 — Deploy (ops, not code)

1. Merge `feat/design` and confirm Vercel SHA ≥ `3d4c81b`.
2. Hard refresh / cache bust — header mein **“Switch to light mode”** hatna chahiye.
3. Browser smoke: `html[data-theme="dark"]`, no theme toggle in header.

---

## Phase 1 — Copy & content (P2, ~30 min)

| # | Task | File(s) | Change |
|---|------|---------|--------|
| 1.1 | Fix **REG-001** How we work step 03 | `src/app/(public)/page.tsx` → `METHODOLOGY_STAGES` | ✅ Done — dark canvas + semantic tokens copy. |
| 1.2 | Grep sweep user-facing copy | `src/**/*.tsx`, `prisma/seed.ts` if any | Search: `light mode`, `Light/Dark`, `dark/light`, `theme toggle`. Fix or remove. |
| 1.3 | Optional SEO | `docs/seo/KEYWORD_RESEARCH.md` | Keyword line about “dark light mode” is SEO-only — keep or rephrase; not UI. |

**Acceptance:** Homepage How we work → Design step mein **Light/Dark** text nahi; manual read of contact, academy, terms/privacy for stray light-mode promises.

---

## Phase 2 — Tailwind `dark:` cleanup (P3, ~2–4 h)

Branch is dark-only, but several client forms still use **light-first + `dark:`** error colors:

- `AccountProfileClient.tsx`, `GoogleSignInButton.tsx`, `ManageRolesClient.tsx`, `AccountInterestsClient.tsx`, `StoreCheckoutClient.tsx` → `text-red-600 dark:text-red-400`

| # | Task | Approach |
|---|------|----------|
| 2.1 | Add or reuse semantic alert token | ✅ `--text-danger` in `globals.css`. |
| 2.2 | Replace `text-red-600 dark:text-red-400` | ✅ Account, Google sign-in, store checkout coupon line. |
| 2.3 | Grep | ✅ `rg 'dark:' src` → 0. |

**Acceptance:** `rg 'dark:(text|bg|border)-' src` → **0** (or documented exceptions for third-party embeds only).

---

## Phase 3 — Runtime & backdrop (P3, ~1 h)

| # | Task | File | Notes |
|---|------|------|--------|
| 3.1 | Simplify theme observer | `src/components/layout/PageBackdrop.tsx` | ✅ Removed `MutationObserver` (theme is fixed dark). |
| 3.2 | No client theme script | Confirm no `localStorage` theme init in `layout` / inline scripts | Already removed with toggle — re-grep `localStorage` + `theme`. |

**Acceptance:** No JS path can set `data-theme="light"`.

---

## Phase 4 — Documentation alignment (P3, ~1–2 h)

Docs still describe **dual light/dark** tokens (confuses agents and QA):

| Doc | Action |
|-----|--------|
| `docs/07-PRODUCT-DESIGN-AND-UI-SYSTEM.md` | Remove light column; single dark token table; drop ThemeToggle references. |
| `docs/QA-BUG-REPORT-HINGLISH.md` | Update filter-chip note (lines referencing light+dark contrast). |
| `docs/09-MULTI-ROLE-ACADEMY-PLAN.md` | “dark/light responsive UI” → dark-only responsive. |
| `FIX_PLAN.md` | Mark FIX-001 done when 1.1 ships. |

**Acceptance:** `rg 'data-theme="light"' docs` → **0**; design index points to dark-only only.

---

## Phase 5 — Verification gates

```powershell
npm run check
npx next build
npm run test:e2e   # includes dark theme assert
```

**Browser (@Browser / Playwright):**

| Check | Expected |
|-------|----------|
| Header | No “Switch to light mode” |
| `document.documentElement.getAttribute('data-theme')` | `"dark"` |
| Homepage How we work → Design | No Light/Dark copy |
| Login / account error states | Readable on dark canvas (no washed-out light red) |
| 360px / 768px / 1440px | No light flash on load; `color-scheme: dark` on scrollbars/inputs |

**Post-deploy prod (read-only):** Same header + `data-theme` check on `https://veyomint.com`.

---

## Effort summary

| Phase | Priority | Effort |
|-------|----------|--------|
| 0 Deploy | P0 | Ops |
| 1 Copy | P2 | XS |
| 2 Tailwind `dark:` | P3 | S–M |
| 3 Runtime | P3 | XS |
| 4 Docs | P3 | S |
| 5 Verify | — | 30 min |

**Recommended order:** **0 → 1 → 5 (smoke) → 2 → 4 → 5 (full)**.

---

## Out of scope (do not re-add)

- Light mode toggle or `data-theme="light"` CSS block  
- `prefers-color-scheme` auto-switch (dark-only product decision)  
- Per-user theme preference in DB  

---

*Implementation task: start with Phase 1.1 (one-line copy fix) + deploy Phase 0 for production parity.*