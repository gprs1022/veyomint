# Central account hub & capabilities

## Overview

One Veyomint login powers the main site, Store, Academy, and staff portals. Personal access uses **`UserCapability`** rows; staff authority uses **`UserRole`** (`USER`, `ACADEMY_ADMIN`, `SUPER_ADMIN`).

## Platform capabilities

| Capability | Typical status at signup | Access |
|------------|--------------------------|--------|
| `BUYER` | Active | Store purchases (enforced by orders/licenses) |
| `STUDENT` | Active if chosen on register | Nav/routing only; courses require `Enrollment` |
| `SELLER`, `SCRIPT_WRITER`, `VOICE_ARTIST` | Pending until approved | Apply via register or `/account/roles` |
| `CLIENT` | Active when authenticated inquiry submitted | `/account/inquiries` |

Staff roles are **not** capabilities; Super Admin assigns them via **Manage access** (`PATCH /api/super-admin/users/[id]/access`).

## Routes

| Path | Purpose |
|------|---------|
| `/account` | Personal overview (all roles, including staff) |
| `/account/profile` | Profile, sign-in preference, password |
| `/account/roles` | Manage roles table |
| `/account/settings` | Settings stubs + links |
| `/academy/profile` | Redirects to `/account/profile` |

## APIs

- `GET /api/account/capabilities`
- `POST /api/account/capabilities/apply`
- `PATCH /api/account/profile`
- `GET /api/account/profile`
- `PATCH /api/account/interests` — dual-writes `customerRole` + capabilities
- `GET /api/super-admin/users` — includes capabilities
- `GET /api/super-admin/users/[id]`
- `PATCH /api/super-admin/users/[id]/capabilities`
- `POST /api/admin/inquiries/[id]/role-decision`

## Migration

`0007_platform_capabilities_account_profile` backfills `BUYER` (+ `STUDENT` from legacy `customer_role`).

`customerRole` remains temporarily for post-login; new code should prefer capabilities.