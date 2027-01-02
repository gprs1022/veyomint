# Account role access remediation (IMP-027)

**Problem:** “Manage roles” implied Super Admin / cross-user control. Any signed-in customer could open `/account/roles`, which looked like a privilege bug but was actually **self-service marketplace capabilities** (`PlatformCapability`).

**Not a bypass:** APIs already restrict approval to `requireSuperAdmin()` / `requireAdmin()`. The bug was **product + security UX** (naming, IA, mixed staff rows).

## Target model

| Layer | UI name | Path | Who |
|-------|---------|------|-----|
| Customer capabilities | **Marketplace roles** | `/account/roles` | Any signed-in `USER` (self apply/view only) |
| Staff authority | **Manage users & access** | `/super-admin` | `SUPER_ADMIN` only |

## Done in code

- Central copy constants: `src/modules/account/account-hub.copy.ts`
- Nav, overview card, page title/lead, `ManageRolesClient` staff block separated from marketplace table
- Role-application admin alert points to `/super-admin` (not “Manage roles” on account)
- `docs/18-CENTRAL-ACCOUNT-AND-CAPABILITIES.md` aligned

## Verification

- Buyer: `/account/roles` — apply Seller/Writer/Voice only; no approve controls
- Super Admin: same page + link to `/super-admin`; staff work in **Work** nav section
- `PATCH /api/super-admin/users/[id]/capabilities` — still 403 for `USER`

## Follow-ups → IMP-028

Buyer-hub optimization (hide roles from default Buyer, public apply funnel, status-only when pending): **[28-BUYER-ACCOUNT-HUB-OPTIMIZATION-PLAN.md](./28-BUYER-ACCOUNT-HUB-OPTIMIZATION-PLAN.md)**.

Other backlog:

- Redirect alias `/account/marketplace-roles` → `/account/roles`
- Audit log UI for capability decisions in Super Admin