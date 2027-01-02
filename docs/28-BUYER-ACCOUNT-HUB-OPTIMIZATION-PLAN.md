# Buyer account hub optimization (IMP-028)

**Status:** Implemented (IMP-028, Dec 2025) — visibility helper, nav/overview, route guards, `/account/application-status`, Store funnel links.  
**Builds on:** [27-ACCOUNT-ROLE-ACCESS-REMEDIATION.md](./27-ACCOUNT-ROLE-ACCESS-REMEDIATION.md) (naming fix done).  
**Policy:** *Buyer = shop + own profile + own purchases/inquiries only. Creator/partner access is Veyomint-controlled via Super Admin.*

---

## 1. Problem (optimized UX)

| Issue | Why it matters |
|-------|----------------|
| **Marketplace roles** in every account sidebar | Buyers feel there is a “control panel” inside their account |
| One table mixes **activity** (Buyer, Student, Client) and **partner programs** (Seller, Writer, Voice) | Wrong mental model; erodes trust |
| **Apply now** on the main hub | Belongs on public “Work with Veyomint” / Store apply flows, not daily account |
| Backend is already safe | This is **product IA + visibility**, not a new RBAC layer |

---

## 2. Target information architecture

### 2.1 Default signed-in customer (Buyer-first)

**Account sidebar (always):**

- Overview  
- My profile  
- My orders  
- Downloads  
- My courses *(only if student/enrolled — existing gating)*  
- My inquiries  
- Settings  
- Help & support  

**Not in default sidebar:** Marketplace roles, any staff wording, “Apply” for creator programs.

### 2.2 When to show creator / capability UI

Show **Application status** (rename or slim `/account/roles`) **only if**:

```text
user has PENDING | REJECTED | REVOKED on SELLER | SCRIPT_WRITER | VOICE_ARTIST
OR user has ACTIVE on any of those (future: link to Creator desk)
OR user arrived via apply-flow deep link (?applied=voice) after submit
```

**Staff (`SUPER_ADMIN` / `ACADEMY_ADMIN`):** keep **Work** nav block; marketplace table optional or same visibility rule (staff are not “buyers” in UX).

### 2.3 Public entry (applications)

| Program | Existing entry (keep / polish) | Backend |
|---------|-------------------------------|---------|
| Voice artist | `/store/voice-artists/apply` | `applyForCapability` + forms |
| Script writer | `/store/script-writers/apply` | same |
| Seller / general creators | `/store/creators/apply` | `POST /api/store/creators/apply` |
| Hub page (optional) | `/work-with-veyomint` or footer **Sell on Veyomint** | links only |

**Rule:** Applying never grants ACTIVE; only **Super Admin** (`PATCH /api/super-admin/users/[id]/capabilities`) or inquiry `role-decision` after review.

### 2.4 After approval (phase 2 product)

When capability is **ACTIVE**:

- Nav item: **Creator studio** / **Partner desk** (not “roles”)  
- Route TBD: e.g. `/account/partner` or role-specific dashboard  
- Until built: single **Application status** row + email CTA is enough  

---

## 3. Implementation phases

### Phase 0 — Spec lock (½ day)

- [ ] Stakeholder sign-off: **Option A strict** (hide roles from default Buyer)  
- [ ] Update [18-CENTRAL-ACCOUNT-AND-CAPABILITIES.md](./18-CENTRAL-ACCOUNT-AND-CAPABILITIES.md) target IA (section 2 above)  
- [ ] Close IMP-027 “follow-ups” by pointing here  

### Phase 1 — Visibility helper (1 PR, small)

**Add** `src/modules/account/account-marketplace-visibility.ts`:

- `shouldShowMarketplaceRolesNav(user, capabilities): boolean` — logic in §2.2  
- `isBuyerOnlyAccount(user, capabilities): boolean` — optional analytics  

**No API changes.**

### Phase 2 — Nav & overview (1 PR)

| File | Change |
|------|--------|
| `AccountShell.tsx` | Render Marketplace roles link only if `shouldShow…` |
| `AccountMenu.tsx` | Same |
| `account/page.tsx` | Remove Marketplace roles from `QUICK_LINKS` for buyer-only; optional single line on overview: “Applied to join as a voice artist? [Status]” when pending |
| `account-hub.copy.ts` | Add `APPLICATION_STATUS_*` labels |

### Phase 3 — Route guard (1 PR)

| File | Change |
|------|--------|
| `account/roles/page.tsx` | If `!shouldShow…` → `redirect("/account")` or friendly `/account/application-status` alias |
| Optional | `account/application-status/page.tsx` — thin wrapper reusing `ManageRolesClient` **apply-cap rows only** (no Buyer/Student/Client table) |

Direct URL `/account/roles` for pure Buyer → redirect (prevents bookmark confusion).

### Phase 4 — Public funnel (1 PR, content)

- Footer / Store: **Work with Veyomint** → `/store/creators/apply` (+ voice/script links)  
- Post-apply redirect: logged-in user → `/account/application-status?submitted=voice` (shows status page once)  
- Register flow: keep optional creator apply; do not add account nav item on signup  

### Phase 5 — Simplify in-account UI (1 PR)

- `ManageRolesClient.tsx`: split **CustomerActivitySummary** (read-only chips on Overview) vs **PartnerApplicationStatus** (pending/active/rejected only)  
- Move **Student** preference link only under **Profile** (remove from roles table)  
- Super Admin footnote unchanged → `/super-admin`  

### Phase 6 — Verify & docs (½ day)

- [ ] Manual matrix: pure Buyer, pending voice, active seller, SUPER_ADMIN  
- [ ] `scripts/qa-account-hub.mjs` — expect 302 for buyer-only on `/account/roles` when guard lands  
- [ ] Vitest: `shouldShowMarketplaceRolesNav` cases  
- [ ] `docs/01-HOW-PEOPLE-USE-VEYOMINT.md` — one row for “partner apply” vs account  

---

## 4. Acceptance criteria

| ID | Criteria |
|----|----------|
| AC-1 | New Buyer signup: account nav has **no** Marketplace roles / Application status |
| AC-2 | Buyer can still buy, download, edit profile, view own inquiries |
| AC-3 | Voice/script/creator apply from Store still creates **PENDING** capability |
| AC-4 | After apply, user sees **one** status entry (nav or overview link), not full roles table |
| AC-5 | `/account/roles` direct hit as buyer-only → redirect to `/account` |
| AC-6 | Super Admin: **Manage users & access** unchanged; optional staff Work nav |
| AC-7 | No new API allows self-**APPROVE** |

---

## 5. Out of scope (this IMP)

- Building full Seller/Creator dashboards  
- Academy enrollment gating changes  
- Replacing `PlatformCapability` with a simpler enum (DB migration)  
- Hiding `/api/account/capabilities/apply` (still needed for Store forms; optional rate limit review only)  

---

## 6. Risks & mitigations

| Risk | Mitigation |
|------|------------|
| Users “lose” status page after apply | Post-apply redirect + email with status URL |
| Support: “Where is my application?” | Overview chip when `PENDING` |
| SEO/crawl | `/account/*` already noindex |
| Staff confused | Staff always see Work nav; marketplace status optional |

---

## 7. Suggested PR order

1. **PR-A:** visibility helper + tests  
2. **PR-B:** nav + overview hide  
3. **PR-C:** route guard + optional `application-status` alias  
4. **PR-D:** apply redirects + footer hub link  
5. **PR-E:** slim UI (table split) + doc sweep  

---

## 8. One-line summary

**Hide marketplace “roles” from the default Buyer hub; keep applications on public Store/Work flows; show in-account status only when relevant; all approvals stay in Super Admin.**