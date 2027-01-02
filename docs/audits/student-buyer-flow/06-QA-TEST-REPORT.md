# 06 — QA Test Report

## Test environment

| Item | Value |
|------|-------|
| Date | 2027-01-01 |
| Repo path | `c:\Users\Pradeep Singh\Pictures\veyomint` |
| Node | >=20 per `package.json` engines |
| DATABASE_URL | Not required for executed unit tests |
| Local `next dev` | **NOT RUN** |
| Production (veyomint.com) | **NOT RUN** (no destructive/live auth actions) |

## Test account types

| Type | Used |
|------|------|
| Student enrolled | BLOCKED — no fixture login in audit |
| Buyer with licenses | BLOCKED |
| Combined | BLOCKED |
| Unauthenticated | Covered indirectly via Vitest/e2e spec review |

## Executed automated tests

| ID | Command | Result |
|----|---------|--------|
| TC-V1 | `npm test -- --run tests/academy-workspace.test.ts tests/account-marketplace-visibility.test.ts tests/post-login.test.ts` | **PASSED** (11/11) |
| TC-V2 | Full `npm run check` | **NOT RUN** (audit scope: targeted tests only) |
| TC-E1 | `npm run test:e2e` | **NOT RUN** |

### Vitest detail

| File | Tests | Status |
|------|------:|--------|
| `tests/academy-workspace.test.ts` | 2 | PASSED — gating before community/classes |
| `tests/account-marketplace-visibility.test.ts` | 4 | PASSED |
| `tests/post-login.test.ts` | 5 | PASSED — routing |

## Manual / runtime cases (NOT RUN)

| ID | Scenario | Status | Blocker |
|----|----------|--------|---------|
| TC-M1 | OBS-001 reproduce past class in UI | NOT RUN | Needs enrolled user + DB session row |
| TC-M2 | Print preview billing OBS-002–005 | NOT RUN | Browser print preview |
| TC-M3 | OBS-006 dual nav active | NOT RUN | Auth session |
| TC-M4 | Download license file | NOT RUN | Paid license fixture |
| TC-M5 | Responsive 320–1920 student pages | NOT RUN | Auth + time |

## Static analysis cases (code inspection = PASSED for design intent)

| ID | Check | Result | Evidence |
|----|-------|--------|----------|
| TC-S1 | Unauthenticated `/academy/dashboard` redirect | PASSED (by e2e spec review) | `e2e/smoke.spec.ts` |
| TC-S2 | Workspace forbidden without enrollment | PASSED | `academy-workspace.test.ts` |
| TC-S3 | Download IDOR guard | PASSED | `download/[licenseId]/route.ts` |
| TC-S4 | Billing scoped to userId | PASSED | `billing/page.tsx` |

## Failed tests

None executed that failed.

## Recommended regression coverage (post-implementation)

1. Vitest: upcoming session filter excludes `startsAt` in past.
2. Vitest: `AccountShell` active class for `/account/profile` only highlights profile.
3. Playwright: logged-in student — dashboard → workspace → billing print (screenshot).
4. Playwright: buyer — `/store/account` download button visible for seeded license.

## Evidence references

- Gap register: [04-EVIDENCE-BASED-GAP-REGISTER.md](./04-EVIDENCE-BASED-GAP-REGISTER.md)
- Inventory: [01-CODEBASE-INVENTORY.md](./01-CODEBASE-INVENTORY.md)