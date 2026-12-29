# Google Drive bug registry (synced into repo)

**Sync date:** 2026-12-28 (Sheet + **public Google Doc** re-sync)  
**Synced by:** Cursor agent (`export?format=txt` + Sheet CSV)

## Sources

| Source | URL | Access |
|--------|-----|--------|
| **Google Doc** | [Veyomint Bugs & Improvements (sharing)](https://docs.google.com/document/d/1Ez322ctsysDxv0msA9uA8Ps1nByk9h_ifVzcaaH2L48/edit?usp=sharing) | **Public** — 26 UX/UI items → [§ Doc list](#google-doc--26-uxui-items-gdoc) |
| **Google Sheet — Bugs tab** (`gid=0`) | [Bug Tracker spreadsheet](https://docs.google.com/spreadsheets/d/1l27qPVKINIfaIrWlXCm-uho98dWz7KwPypVr6Yfdc8w/edit?gid=0#gid=0) | **Export OK** — QA defects `BUG-*` / `VEYO-*` |
| **Google Sheet — Improvements** (`gid=1452887373`) | [Improvements tab](https://docs.google.com/spreadsheets/d/1l27qPVKINIfaIrWlXCm-uho98dWz7KwPypVr6Yfdc8w/edit?gid=1452887373#gid=1452887373) | `IMP-001`–`IMP-018` — see [§ Improvements](#improvements-backlog-imp-not-bugs) |

**Hinglish:** Doc ab **public** — `GDOC-001`…`GDOC-026` neeche. Sheet alag list hai (prod QA). Dono alag; fix detail zyada tar `QA-BUG-REPORT-HINGLISH.md` mein.

**Related repo docs:** [`BUGS.md`](../BUGS.md) (regression audit) · [`docs/QA-BUG-REPORT-HINGLISH.md`](./QA-BUG-REPORT-HINGLISH.md) (priority-wise detail + fix status) · [`FIX_PLAN.md`](../FIX_PLAN.md)

---

## Summary

| Bucket | Count | Notes |
|--------|------:|--------|
| **Google Doc** `GDOC-001`–`GDOC-026` | 26 | UX/UI — navbar, Academy, inquiry, store |
| Sheet: `BUG-101`–`BUG-108` | 8 | Sample rows — triage first |
| Sheet: `VEYO-QA-001`–`VEYO-QA-020` | 20 | Production QA |
| Sheet: `VEYO-ADM-001`–`VEYO-ADM-015` | 15 | Admin QA |
| **Sheet rows total** | **43** | Per `QA-BUG-REPORT-HINGLISH.md` |

---

## Google Doc — 26 UX/UI items (`GDOC-*`)

Source: *Veyomint Bugs & Improvements (Complete List of 24 Points)* — body has **26** numbered items.

| ID | Area | Title | Request (from Doc) | Repo hints | Status |
|----|------|-------|--------------------|------------|--------|
| `GDOC-001` | Nav / Account | Profile icon visibility | Brighter avatar or text avatar in navbar | `AccountMenu.tsx` | Open |
| `GDOC-002` | Nav / Account | Profile submenu copy | Remove “My” prefix on dropdown labels | `AccountMenu.tsx` | Open |
| `GDOC-003` | Nav | Home tab | Add **Home** to main navbar | `HeaderNav.tsx` | Open |
| `GDOC-004` | Layout | Landing breadcrumb gap | Fix extra spacing on Technology / Creative / Academy | `PageHeader.tsx` | Open |
| `GDOC-005` | Home / Tech | Marquee tool logos | Real SVG logos in marquee | `HeroToolkitMarquee` | Open |
| `GDOC-006` | Academy | Course price display | Larger prices; main + discounted | Academy course cards | Open |
| `GDOC-007` | Marketing | Duplicate contact details | De-duplicate inquiry vs footer | `HomeInquirySection`, footer | Open |
| `GDOC-008` | Forms | Disable inquiry until complete | Disable **Send software inquiry** until valid | `ContactForm.tsx` | Open |
| `GDOC-009` | Visual | Hero backgrounds | Better hero images on three pillars | `*Hero*.tsx` | Open |
| `GDOC-010` | Visual | Step number dashes | Consistent dash above 01–04 steps | Methodology sections | Open |
| `GDOC-011` | Forms | Inquiry channel icons | WhatsApp + Mail icons in inquiry | Inquiry panels | Open |
| `GDOC-012` | Tech landing | Full-width service catalog | Service catalog full-width container | `/services/technology` | Open |
| `GDOC-013` | Creative | À la carte title | Fix styling/grammar for à la carte heading | `CreativeStudioPricing.tsx` | Open |
| `GDOC-014` | Academy / Nav | Move “My Courses” | From Academy header → profile menu | `academy/layout.tsx`, `HeaderNav` | Open |
| `GDOC-015` | Academy | Green badge wrap | “2 COURSES AVAILABLE” bg hugs text | Academy badges | Open |
| `GDOC-016` | Academy | Equal-height course cards | Equal grid card heights | `/academy` grid | Open |
| `GDOC-017` | Academy | Remove Vision section | Delete “Our Vision / Learn by making…” | Academy landing | Open |
| `GDOC-018` | Academy | Remove enrollment FAQ | Remove “Before you enrol…” block + dup nav | `AcademyLandingFaq.tsx` | Open |
| `GDOC-019` | Nav | Clean Work sub-menu | Minimal **Work** dropdown items | `HeaderNav.tsx` | Open |
| `GDOC-020` | Store | Cart FAB cursor | `cursor: pointer` on cart float control | `StoreCartProvider.tsx` | Open |
| `GDOC-021` | Global | UI spacing | Consistent margin/padding | Layout pass | Open |
| `GDOC-022` | Global | Responsive alignment | Mobile/tablet alignment | 360/768/1440 QA | Open |
| `GDOC-023` | Academy | Category pill styling | Rounded white pills, black text | Category filters | Open |
| `GDOC-024` | Home | Thesis line layout | “Idea → Product → Story → Growth” alignment | Home hero | Open |
| `GDOC-025` | Footer | Remove duplicate Follow along | Remove block above footer | `about/page.tsx`, footer | Open |
| `GDOC-026` | Team | Social icons on profiles | YouTube, LinkedIn, Portfolio icons | Team cards + CMS | Open |

```powershell
curl -L "https://docs.google.com/document/d/1Ez322ctsysDxv0msA9uA8Ps1nByk9h_ifVzcaaH2L48/export?format=txt" -o gdoc-bugs.txt
```

---

## Sheet — Bugs tab (summary)

**Post-merge prod note (2026-12-28):** `VEYO-ADM-001` / outbox — root cause on production included **`EMAIL_FROM=onboarding@resend.dev`** (Resend sandbox). Fix: Vercel `EMAIL_FROM=Veyomint <noreply@veyomint.com>` + redeploy. See [`docs/13-ENVIRONMENT-DEPLOYMENT-AND-RUNBOOK.md`](./13-ENVIRONMENT-DEPLOYMENT-AND-RUNBOOK.md).

---

## P0 — Critical (`BUG-*` samples only)

| ID | Title | Area | Sheet status |
|----|-------|------|--------------|
| `BUG-101` | Checkout webhook fails on UPI retry | Checkout & Enrollment | Triage |
| `BUG-104` | Staging build fails on Node 22 memory limit | Build & Deployment | Blocked/Paused |

---

## P1 — High

### Confirmed QA (`VEYO-*`)

| ID | Title | Area | Sheet status | Repo fix hint |
|----|-------|------|--------------|----------------|
| `VEYO-QA-001` | Store header 25px overflow at 320×568 | Public Site | Reported | Fixed — `StoreShell` / `AccountMenu` |
| `VEYO-QA-002` | KagazGo privacy vs AdMob contradiction | Public Site | Reported | Fixed — product privacy + seed |
| `VEYO-QA-019` | Portfolio filter active pill invisible (black on black) | Public Site | Reported | Fixed — `.filter-chip` tokens |
| `VEYO-QA-020` | Academy community cards not clickable when enrolled | Academy | *(QA doc)* | Fixed — course page gating |
| `VEYO-ADM-001` | 10+ outbox jobs `DEAD` on `/admin` | Build & Deployment | Reported | Partial — requeue UI + **prod Resend/EMAIL_FROM** |
| `VEYO-ADM-002` | No Voice/Script writer UI on `/admin/store` | Public Site | Reported | Superseded partly by **Creator profiles** CMS tab + publish |
| `VEYO-ADM-003` | Published course missing WhatsApp/Telegram URLs | Academy | Reported | Fixed — seed + publish guard |
| `VEYO-ADM-015` | No batch **Edit** on `/academy-admin` | Academy | *(QA doc only)* | Fixed — `UPDATE_BATCH` |

### Pre-existing sheet samples (P1)

| ID | Title | Area | Sheet status |
|----|-------|------|--------------|
| `BUG-102` | OTP email delayed >3 min | Auth & Verification | In Progress |
| `BUG-103` | Academy HLS freezes on Safari 18 | Academy | Testing/QA |
| `BUG-107` | Coupon resets on bundle annual toggle | Checkout & Enrollment | Reopened |

---

## P2 — Medium

| ID | Title | Area | Sheet status |
|----|-------|------|--------------|
| `VEYO-QA-003` | Homepage 30px overflow at 320×568 | Public Site | Reported |
| `VEYO-QA-004` | Non-interactive “Preview” lesson labels | Academy | Reported |
| `VEYO-QA-005` | Missing canonical on `/store`, `/store/shop` | SEO | Reported |
| `VEYO-QA-006` | Empty store copy says “match your filter” | Public Site | Reported |
| `VEYO-QA-007` | Portfolio cards reuse `/banner.png`, empty `alt` | Public Site | Reported |
| `VEYO-QA-008` | Balloon Kingdom portrait in landscape slot | Public Site | Reported |
| `VEYO-QA-009` | Road Rush screenshots cropped in portrait slots | Public Site | Reported |
| `VEYO-QA-010` | Block Puzzle landscape banner cropped | Public Site | Reported |
| `VEYO-QA-011` | Site `/privacy` incomplete (Store, cookies, DPDP) | Public Site | Reported |
| `VEYO-QA-012` | `/terms` incomplete; `/contact` plain text | Public Site | Reported |
| `VEYO-ADM-004` | `/super-admin`, `/academy-admin` slow first load (>10s) | Build & Deployment | Reported |
| `VEYO-ADM-005` | CMS default `gdprCompliant: true` | Public Site | Reported |
| `VEYO-ADM-006` | Class sessions list missing course/date/time | Academy | Reported |
| `VEYO-ADM-007` | Coupon UI shows “Fixed (paise)” | Checkout & Enrollment | Reported |
| `VEYO-ADM-008` | Admin forms missing label/id/name | Public Site | Reported |
| `VEYO-ADM-009` | Duplicate “Founding Cohort” batch labels | Academy | Reported |
| `BUG-105` | Mobile hero CTA overlaps nav (375px) | Public Site | Assigned |
| `BUG-108` | Sitemap 404 after deploy | SEO | **Resolved** (sheet) |

---

## P3 — Low

| ID | Title | Area | Sheet status |
|----|-------|------|--------------|
| `VEYO-QA-013` | `/store` missing from `sitemap.xml` | SEO | Reported |
| `VEYO-QA-014` | Heading skip on `/`; no H2 on `/services/technology` | SEO | Reported |
| `VEYO-QA-015` | Touch targets <24px (Academy sub-nav, footer) | Public Site | Reported |
| `VEYO-QA-016` | Team profile “NOida” typo | Public Site | Reported |
| `VEYO-QA-017` | Duplicate region eyebrow on location hubs | Public Site | Reported |
| `VEYO-QA-018` | Inaccurate blog read-time labels | Public Site | Reported |
| `VEYO-ADM-010` | Inconsistent admin titles / login copy | Public Site | Reported |
| `VEYO-ADM-011` | Duplicate Home in sidebar; audit log no time | Public Site | Reported |
| `VEYO-ADM-012` | Default thumbnail `/banner.png` in store admin | Public Site | Reported |
| `VEYO-ADM-013` | CMS grammar / wrong role labels | Public Site | Reported |
| `VEYO-ADM-014` | Open test support ticket in academy-admin | Academy | Reported |
| `BUG-106` | Missing canonical on course pages | SEO | Reported |

---

## Full sheet export (Bugs tab)

> Verbatim fields from Google Sheets export — use for ID lookup. **Description** truncated in table; see Sheet or `QA-BUG-REPORT-HINGLISH.md` for scenarios.

| Bug ID | Title | Area | Severity | Priority | Status | Reference URL |
|--------|-------|------|----------|----------|--------|---------------|
| BUG-101 | Checkout webhook fails on UPI retry | Checkout & Enrollment | Critical | Critical | Triage | — |
| BUG-102 | OTP verification email delayed >3 mins | Auth & Verification | High | High | In Progress | — |
| BUG-103 | Academy video player freezes on Safari | Academy | High | Medium | Testing/QA | https://veyomint.com/academy |
| BUG-104 | Staging build fails on Node 22 memory limit | Build & Deployment | Critical | High | Blocked/Paused | https://veyomint.com/ |
| BUG-105 | Mobile hero CTA overlaps nav menu | Public Site | Medium | Medium | Assigned | https://veyomint.com/ |
| BUG-106 | Missing canonical tag on course pages | SEO & Indexing | Low | Low | Reported | https://veyomint.com/academy |
| BUG-107 | Coupon discount not applied to bundle | Checkout & Enrollment | High | Critical | Reopened | — |
| BUG-108 | Sitemap.xml returning 404 after deploy | SEO & Indexing | Medium | High | Resolved | — |
| VEYO-QA-001 | Store header overflow 320×568 | Public Site | High | High | Reported | https://veyomint.com/store |
| VEYO-QA-002 | KagazGo privacy vs AdMob | Public Site | High | High | Reported | https://veyomint.com/products/kagazgo/privacy |
| VEYO-QA-003 | Homepage overflow 320×568 | Public Site | Medium | Medium | Reported | https://veyomint.com/ |
| VEYO-QA-004 | Fake Preview lesson labels | Academy | Medium | Medium | Reported | /academy/courses/… |
| VEYO-QA-005 | Store canonical/title | SEO | Medium | Medium | Reported | https://veyomint.com/store |
| VEYO-QA-006 | Empty store misleading filter copy | Public Site | Medium | Medium | Reported | https://veyomint.com/store/shop |
| VEYO-QA-007 | Portfolio duplicate banner.png | Public Site | Medium | Medium | Reported | https://veyomint.com/portfolio |
| VEYO-QA-008 | Balloon Kingdom aspect | Public Site | Medium | Medium | Reported | https://veyomint.com/products |
| VEYO-QA-009 | Road Rush screenshot crop | Public Site | Medium | Medium | Reported | /products/road-rush |
| VEYO-QA-010 | Block Puzzle screenshot crop | Public Site | Medium | Medium | Reported | /products/block-puzzle |
| VEYO-QA-011 | Incomplete /privacy | Public Site | Medium | Medium | Reported | https://veyomint.com/privacy |
| VEYO-QA-012 | Incomplete /terms | Public Site | Medium | Medium | Reported | https://veyomint.com/terms |
| VEYO-QA-013 | /store not in sitemap | SEO | Low | Low | Reported | /sitemap.xml |
| VEYO-QA-014 | Heading hierarchy | SEO | Low | Low | Reported | /services/technology |
| VEYO-QA-015 | Small touch targets | Public Site | Low | Low | Reported | /academy |
| VEYO-QA-016 | “NOida” typo | Public Site | Low | Low | Reported | /team/pradeep-singh |
| VEYO-QA-017 | Duplicate location eyebrow | Public Site | Low | Low | Reported | /locations/… |
| VEYO-QA-018 | Blog read-time wrong | Public Site | Low | Low | Reported | /blog |
| VEYO-ADM-001 | Outbox DEAD jobs alert | Build & Deployment | High | High | Reported | /admin |
| VEYO-ADM-002 | Voice/Script admin UI missing | Public Site | High | High | Reported | /admin/store |
| VEYO-ADM-003 | Empty community links | Academy | High | High | Reported | /admin/academy |
| VEYO-ADM-004 | Slow super/academy-admin load | Build & Deployment | Medium | Medium | Reported | /super-admin |
| VEYO-ADM-005 | CMS gdprCompliant default true | Public Site | Medium | Medium | Reported | /admin/cms |
| VEYO-ADM-006 | Class session list sparse | Academy | Medium | Medium | Reported | /admin/academy |
| VEYO-ADM-007 | Coupon “paise” label | Checkout & Enrollment | Medium | Medium | Reported | /admin/store |
| VEYO-ADM-008 | Admin a11y form attributes | Public Site | Medium | Medium | Reported | /admin/* |
| VEYO-ADM-009 | Duplicate batch dropdown labels | Academy | Medium | Medium | Reported | /academy-admin |
| VEYO-ADM-010 | Admin title/branding drift | Public Site | Low | Low | Reported | /admin/store |
| VEYO-ADM-011 | Duplicate Home + audit time | Public Site | Low | Low | Reported | /admin |
| VEYO-ADM-012 | Default /banner.png thumbnail | Public Site | Low | Low | Reported | /admin/store |
| VEYO-ADM-013 | CMS copy grammar | Public Site | Low | Low | Reported | /admin/cms |
| VEYO-ADM-014 | Open test support ticket | Academy | Low | Low | Reported | /academy-admin |
| VEYO-QA-019 | Portfolio filter pill contrast | Public Site | High | High | Reported | /portfolio |

**Also tracked in QA doc (not cleanly in sheet CSV row):** `VEYO-QA-020` — enrolled academy community cards not clickable.

---

## Improvements backlog (`IMP-*`, not bugs)

18 rows on Improvements tab (`IMP-001`–`IMP-018`): navbar simplification, technology landing sequences, store/creators marketplace, `/about`, `/faqs`, global privacy/terms upgrades. Status **Proposed** on sheet. Track under product roadmap (`docs/19-*`, `docs/20-*`) — not duplicated as defects here.

---

## How to re-sync from Google Drive

```powershell
curl -L "https://docs.google.com/document/d/1Ez322ctsysDxv0msA9uA8Ps1nByk9h_ifVzcaaH2L48/export?format=txt" -o gdoc-bugs.txt
curl -L "https://docs.google.com/spreadsheets/d/1l27qPVKINIfaIrWlXCm-uho98dWz7KwPypVr6Yfdc8w/export?format=csv&gid=0" -o bugs-tab.csv
curl -L "https://docs.google.com/spreadsheets/d/1l27qPVKINIfaIrWlXCm-uho98dWz7KwPypVr6Yfdc8w/export?format=csv&gid=1452887373" -o improvements-tab.csv
```

Update this file + `docs/QA-BUG-REPORT-HINGLISH.md` when Sheet status or Doc list changes.