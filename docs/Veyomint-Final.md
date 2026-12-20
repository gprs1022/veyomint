# Veyomint / Accounts and access

One person can buy a file, take a course and run an academy using the same sign-in. The site should open the task they came for. Only a Super Admin can give someone staff access.

> **Status:** Final product & implementation specification (proposed).  
> **Baseline:** Production has email auth, Academy (Razorpay enrollments), Creative Store (licenses), and admin portals — see [11-COMPLETE-BACKEND-MODULES-AND-APIS.md](./11-COMPLETE-BACKEND-MODULES-AND-APIS.md) and [10-COMPLETE-FRONTEND-AND-UI-FLOWS.md](./10-COMPLETE-FRONTEND-AND-UI-FLOWS.md).  
> **Not built yet:** Signup interests (`customerRole`), `/account` hub, `USER` role migration, `staffAcademyId`, Manage Access users API, Google sign-in, staff ↔ personal switch, and §09 payment hardening.  
> **Execution:** Phased build in [§11](#11--implementation-phases). Plan: **[12-VEYOMINT-FINAL-EXECUTION-PLAN.md](./12-VEYOMINT-FINAL-EXECUTION-PLAN.md)**. Local completion report: **[13-VEYOMINT-FINAL-COMPLETION-REPORT.md](./13-VEYOMINT-FINAL-COMPLETION-REPORT.md)**. Platform phases 0–5: [06-IMPLEMENTATION-PLAN.md](./06-IMPLEMENTATION-PLAN.md).

### Terminology (UI vs database)

| User-facing label | Database field | Purpose |
| --- | --- | --- |
| Buyer / Student / Both | `User.customerRole` | **Interest** — starting page, nav order, analytics. Does **not** grant access. |
| Personal account (staff off) | `User.role = USER` | Default security role for all public signups. |
| Academy Admin / Super Admin | `User.role` | **Staff authority** — Super Admin assigns only. |
| My interests | `PATCH /api/account/interests` | Updates `customerRole` only; never touches enrollments, orders, or staff. |

## 01 / Choose where to start

**First visit** — Browse courses and files freely. Ask people to sign in when they need to pay or open private content. When creating an account, give people one simple choice.

### What would you like to do?

- **Buyer · Buy digital assets** — Find characters, backgrounds and bundles in the Store.
- **Student · Join the Academy** — Explore courses and attend classes.
- **Both · Buy and learn** — Keep courses and downloads together.

**You can change this later.** Your choice sets your starting page. You can always shop or learn with this account. Signing up is free. Paid items and classes require separate access.

On the main signup page, let the person pick. From Store checkout, preselect Buyer. From course checkout, preselect Student. Keep all three choices visible and editable. Continue with Google or email. If already registered, choose Sign In and skip the question.

**Change later** — Open **Profile** ([`/academy/profile`](./10-COMPLETE-FRONTEND-AND-UI-FLOWS.md)) → **My interests**. Pick Buyer, Student or Both. This changes which area appears first. It never removes a file, a receipt or a class.

**Returning visitor** — Continue the original task when permitted. Otherwise use the following destinations.

Person | First screen | Main action
---|---|---
Buyer, no files yet | Store | Browse Assets
Student, no courses yet | Academy | Explore Courses
Both, no purchases yet | My Account | Browse Assets or Explore Courses
Buyer with files | My Downloads | Download the purchased file
Student with courses | My Courses | Join Class or Continue Lesson
Both, or has courses and files | My Account | Choose My Courses or My Downloads
Academy Admin | Named academy | View today’s classes
Super Admin | Platform overview | Review issues or manage users

**When interests overlap** — Show both areas when someone chooses Both, owns both, or has access outside their chosen interest. Put the chosen interest first. Use Browse Assets or Explore Courses for an empty area.

**Example** — Priya teaches at Noida Academy, studies with another academy and bought a background. On a normal work login she sees Noida Academy. She can switch to My Account to continue her lesson or download her background. Opening a lesson link takes her directly to her own class after sign-in.

## 02 / Sign in once

**Use Google** — Tap Continue with Google and choose an account. Check the email shown before you pay. If you close the Google window, your cart and the email option stay available.

**Use email** — Choose Sign In. If this is your first visit, choose Create Account, select Buyer, Student or Both, enter your details, open the verification email, tap the link and return to the page where you started. Choose Resend if the message hasn’t arrived after checking Spam.

**Already signed up with that email?** Sign in using your usual method, then choose Profile → Link Google. If you forgot your password, use Forgot password and open the latest reset link.

**Empty cart?** Return to the same Store page in the browser where you added the files. Signing in on a different device won’t bring the cart with you.

**After sign-in** — Check the item and price. Only the Pay button starts payment.

## 03 / Buy and download

Rahul wants a background for a video. He can browse before signing in.

1. Open Store and choose a background. Check the preview, price, file type and rules for using it.
2. Tap Add to Cart, then Checkout. Sign in or create an account here.
3. Check the final price after any discount. Tap Pay once.
4. When payment is confirmed, show the purchased file with **Download** and **View License**.

**Next visit** — Rahul signs in and sees My Downloads. No course registration or student profile is required. If he uses his last download, show “Download limit reached” and a support option. His license remains visible.

**Price check** — A ₹600 character and ₹400 background cost ₹1,000. One valid 20% coupon brings the total to ₹800. To use a different code, remove the first one. If the final price changes, review it again before paying.

**Need proof?** Copy the code from My Downloads & Licenses. Open Verify License to check the file and the partly hidden buyer name. Use the dispute instructions there if a video platform asks for proof.

## 04 / Join a course

Priya wants a weekend course. She needs to know the class time before paying.

1. Open Academy. Choose a course and check the fee, class times and available seats.
2. If already enrolled, choose Open Classroom. If full, offer Ask about the next batch. Otherwise choose Enroll.
3. Sign in, confirm the fee and pay. When enrollment is active, open the classroom.
4. Put the next class time and **Join Class** first when available. Otherwise show **Continue Lesson** or the next scheduled date.

Keep recordings, homework, attendance, certificates, receipts and help within reach. If no class is scheduled, say so and show how to contact the teacher.

**If Priya buys a file later** — Keep her course progress. Show My Courses and My Downloads on the same home page. She never has to change roles.

**Both products** — My Account shows the next class or unfinished lesson and the latest purchased file. Each has one button. Keep the full course list, download history, receipts and support one tap away.

**No active courses or files** — Show previous purchases under History, explain why access ended and offer help. Keep the two browsing choices available.

## 05 / Run an academy

Amit opens his work area. The academy name stays visible so he knows whose records he is changing.

1. Today — check upcoming classes, unanswered student questions and outstanding fees.
2. Students — look up a student in this academy. If someone already has a Veyomint account, invite them to confirm the connection without creating a second account or exposing other academies’ records.
3. Classes — choose a course, group, teacher, date and time. Add the meeting link and publish. Check the correct students can see it.
4. After class — mark attendance, share material, review homework, issue receipts or certificates when appropriate, and reply to students.

**Example** — Priya wants to move to weekends. Verify the new group belongs to her academy and course. Check space before releasing her old place. Keep her grades and attendance. If the group is full, leave her current place unchanged.

Amit can manage his assigned academy only. He cannot change roles, manage the Store or view another academy’s reports. If he studies elsewhere, he opens My Account for his own course.

**Staff menu** — The academy name, Today, Students, Courses & Classes, Fees, Reports and Support. Put assignments, attendance and certificates inside the relevant course. Keep the My Account switch beside the person’s name.

## 06 / Manage Veyomint

The Super Admin starts with work that needs attention. Examples include payments without access, pending creator applications and academies without an active administrator.

Area | What I can do
---|---
Users | Find a person, review access and grant or remove staff permissions
Academies | Create an academy, assign staff, check status and open a selected academy
Store | Manage files, discounts, licenses and creator profiles
Website | Review inquiries, publish content and manage search settings
Activity | See who changed access, when and why

**Give an existing user staff access**

1. Open **Users**. Search by email and check the person’s name and account status.
2. Choose **Manage Access**. Show personal purchases and courses separately from staff permissions.
3. Choose Personal only, Academy Admin or Super Admin. For Academy Admin, choose one active academy. Display the current and proposed access side by side.
4. Review what the person will be able to do. Enter a reason and confirm your identity. Give platform-wide access a separate, explicit warning.
5. Save once. End the affected user’s old sessions, record the change and notify them. They sign in again with their usual account.

> Example confirmation — “Give Amit access to manage Noida Academy? He’ll be able to manage its students, classes and fees. His own courses and purchases will stay the same.” Buttons — Cancel / Give access.

**When Amit leaves** — Choose Remove staff access. His personal account stays active. If he moves to another academy, replace the old assignment in the same operation. Blocking the entire account is a separate action.

**If the email already exists** — Open the matching user. The current Create Academy Admin form rejects duplicate email addresses. If no account exists, send an invitation and grant access only after the person verifies the address.

### What changes when you edit access?

New selection | Required choice | Result after signing in again
---|---|---
Personal only | Confirm removal of staff access | Courses, receipts and files stay available
Academy Admin | Select one active academy | Staff tools work only for that academy
Super Admin | Confirm full platform access with fresh authentication | All academies, platform settings and Store management become available

If the person is already a Super Admin, another authorized Super Admin must make the change. Never remove the final active Super Admin. Record the reason for each change.

## 07 / When something goes wrong

> Don’t pay again yet. Keep your payment message or order number.

1. Check which email you used when you paid. Sign in with that email.
2. For a file, open **My Downloads & Licenses**. For a class, open **My Courses**.
3. If your bank shows a payment but the item is still missing, contact the team. For Store purchases, call **+91 88158 28455**. For a course, use **Contact**.

You can say, “I paid ₹800 for a character and a background today at 4 pm. My order number is ____. I can’t see the files in my account.”

Never share your password, card PIN or one-time code.

Problem | What to do
---|---
File download stopped | Check Downloads on your device before using another attempt. If none remain, contact Store support with your order number
Course missing | Check the signed-in email. Ask Academy support to check enrollment, academy status and class group
Class full | Ask about the next group. Keep an existing seat until a transfer is confirmed
Previous work area still appears | Sign out and sign in again. If the academy name is wrong, stop and ask the Super Admin to check your assignment
Google is unavailable | Use a previously linked email login or the verified account recovery process

## 08 / Implementation decisions

**Current constraint** — The existing User.role and User.academyId fields serve multiple purposes. The course guard checks an Academy Admin’s assigned academy before looking at personal enrollment. Simply promoting a learner in Academy A to manage Academy B could block their own class in A.

**Recommended design** — Replace the legacy STUDENT permission default with USER. Save the chosen customer role in User.customerRole. Store staff authority separately in User.role. A Buyer has a real saved BUYER selection and never needs a student record to shop.

Field | Values | Who controls it
---|---|---
User.customerRole | `BUYER`, `STUDENT`, `BOTH`, or `NULL` (legacy / unset) | Customer at signup or Profile → My interests |
User.role | `USER`, `ACADEMY_ADMIN`, `SUPER_ADMIN` | Server sets `USER` at public signup. Only Super Admin grants staff |
User.staffAcademyId | One active academy for Academy Admin; otherwise `NULL` | Super Admin |
User.academyId | Optional legacy learner association; prefer **enrollments** for roster scope | Enrollment / admin grant flows; **do not** set on `BUYER`-only signup |
Course access | Active `Enrollment` in an active `Academy` | Pay or admin grant; `requireEnrolledStudent(courseId)` |
Download access | Paid `StoreOrder`, active `AssetLicense`, quota | Store checkout; **not** `customerRole` |

### Access invariants (non-negotiable)

1. **Never** use `customerRole` or `User.role === USER` to allow downloads, classrooms, or admin APIs.
2. **Store:** `requireUser()` + order ownership + license checks (same as today, hardened per §09).
3. **Academy:** `Enrollment.status === ACTIVE` + academy status (existing guards).
4. **Staff:** `User.role` + `staffAcademyId` for tenant scope — not `customerRole`, not personal `academyId` alone.
5. Changing interests or staff access **must not** delete orders, enrollments, licenses, or progress.

### Current repo vs target (migration snapshot)

| Area | Today (`prisma/schema.prisma`, Dec 2026) | Target (this doc) |
| --- | --- | --- |
| `UserRole` enum | `STUDENT`, `ACADEMY_ADMIN`, `SUPER_ADMIN` | `USER`, `ACADEMY_ADMIN`, `SUPER_ADMIN` |
| Customer interest | Implicit (everyone `STUDENT`) | `CustomerRole` enum + `User.customerRole` |
| Staff academy | `User.academyId` on admins | `User.staffAcademyId`; staff reads scope from here |
| Public register | `role: STUDENT`, often default `academyId` | `role: USER`, `customerRole` required; **no** default academy for `BUYER` |
| Post-login home | `getRoleHomePath` → `/academy/dashboard` for customers | `resolvePostLoginPath` (see below) |
| Profile interests | Not present | `PATCH /api/account/interests` |

### Public API contracts (proposed)

**`POST /api/auth/register`** (Zod at boundary)

```json
{
  "name": "string",
  "email": "string",
  "password": "string",
  "phone": "string | optional",
  "customerRole": "BUYER | STUDENT | BOTH",
  "callbackUrl": "string | optional"
}
```

- Server sets `role: USER` always. Reject `role`, `staffAcademyId`, or any staff enum in body.
- Persist `customerRole` on user row through email verification.
- If `customerRole === BUYER`, set `academyId: null` (do not attach default academy).

**`PATCH /api/account/interests`** (`requireUser()`)

```json
{ "customerRole": "BUYER | STUDENT | BOTH" }
```

- Updates only the caller’s `customerRole`. No staff fields.

**`POST /api/auth/google`** (proposed) — same `customerRole` rules on first account creation only.

### `resolvePostLoginPath` (server-side, proposed)

Replace customer use of `getRoleHomePath` alone. Pseudocode order:

1. Valid `callbackUrl` on allowed host → use it.
2. `SUPER_ADMIN` → `/super-admin`; `ACADEMY_ADMIN` → `/academy-admin` (staff work login).
3. Count active enrollments (active academies) and active store licenses (paid, not revoked; quota exhausted still counts for “My Downloads”).
4. Apply `customerRole` + counts:
   - Licenses only → `/store/account` (or `/account` when built).
   - Enrollments only → `/academy/dashboard`.
   - Both or `customerRole === BOTH` or unset with no access → `/account`.
   - `BUYER` + no licenses yet → `/store/shop`.
   - `STUDENT` + no enrollments yet → `/academy`.
5. Surface pending payment / outbox state on destination when order `PENDING`.

Implement in `src/lib/auth/post-login.ts` (new) and call from `POST /api/auth/login`, Google callback, and verify-email success redirect.

**Public signup contract** — `POST /api/auth/register` and first-time Google signup accept `customerRole` only from the three customer options. Reject staff roles and staff assignments in public requests. Require a choice for new accounts. Carry it through email verification. On existing sign-in, ignore any signup choice and preserve the saved profile. `PATCH /api/account/interests` updates only the signed-in person’s `customerRole`.

**Existing accounts** — Deploy support for USER before changing defaults. Replace hard-coded STUDENT checks in registration, login routing, student management, reports, seeds and dashboard counts. Migrate legacy personal roles to USER while preserving user IDs and staff roles. Use purchase and enrollment history to suggest a starting choice for existing accounts. With neither, leave the choice unset and offer it on My Account. Never interrupt an existing checkout to ask. Confirm account and access counts before retiring the legacy permission value.

**Reporting** — Count enrolled students from enrollments and paying buyers from paid orders. Count signup choices separately. A person who chooses Student without joining a class should never appear in a class roster.

1. Add User.staffAcademyId for the staff assignment. Keep User.academyId for the existing learner association. Backfill staffAcademyId for current Academy Admins and verify assignments. After migration, read staff scope only from staffAcademyId. Do not infer personal enrollment from the former staff field. Check student lists that currently filter only by STUDENT so promoted learners remain visible in their enrolled classes.
2. On personal pages, check the user’s own active enrollment and academy status or their own paid, valid license. On staff pages, check the current role and staff academy on every request. Keep staff previews separate from personal progress and downloads.
3. Resolve the login destination on the server. Use a permitted internal return path first, then the staff home or customer history. Keep Store checkout on the original shopping site. Shared sign-in does not transfer the browser cart between sites.
4. Add a Super Admin–only access-change operation. Require a verified active target for promotion. Reject self-promotion, self-removal and removal or suspension of the last active Super Admin. Recheck permissions and the last-admin rule inside the transaction, including simultaneous changes.
5. Save role, staff assignment, session revocation, audit entry and queued notification together. Reject outdated edits and reload current access. Never modify purchases, learning history or course membership during a staff change.

### Proposed screens and operations

Surface | Contract
---|---
/account | New personal home. Reuse /academy/dashboard and /store/account for their lists
/super-admin → Users | Search verified accounts by email. Show staff access and account status separately from purchases
GET /api/super-admin/users | Proposed paginated search with minimal identity and access fields. Restrict to Super Admin
PATCH /api/super-admin/users/[id]/access | Proposed change with role, staffAcademyId, reason and expected record version. Return a conflict on a stale edit
Existing Academy Admin editor | Route new assignments and reassignments through the same access checks. Keep account suspension separate from staff removal

**Destination order** — Accept only an authorized internal return path on the correct host. Otherwise use the staff home for a work login. For personal access, count active enrollments in active academies and paid, unrevoked licenses. An exhausted download count still belongs in My Downloads. Combine the selected interests with actual access for navigation. For both areas or an unset choice without access, use /account. For a single area, open its catalog if empty or its personal list if populated. Preserve the saved interest when purchases change. Show a pending payment notice on every relevant destination. Use the main domain for /account and staff pages to avoid Store rewrites.

**Migration check** — Reconcile old staff assignments with actual enrollments before changing any personal association. Replace role-only filters on student lists, updates and reports with academy membership and enrollment checks. Do not let a teacher’s preview mark lessons complete for a student. Update the old admin editor and session checks before enabling promotion.

**Code touchpoints** — Primary files to change:

| Layer | Paths |
| --- | --- |
| Schema | `prisma/schema.prisma`, new migration (`USER` + `CustomerRole` + `staffAcademyId`) |
| Auth | `src/modules/auth/auth.schema.ts`, `auth.service.ts`, `src/lib/auth/guards.ts`, `src/lib/auth/post-login.ts` (new), `session.ts` |
| HTTP | `src/app/api/auth/register/route.ts`, `login/route.ts`, `src/app/api/account/interests/route.ts` (new) |
| UI | `src/components/auth/AuthForms.tsx` (`RegisterForm` cards), `src/app/(public)/register/page.tsx`, `src/app/academy/profile/page.tsx`, `src/app/account/page.tsx` (new) |
| Academy | `src/modules/academy/academy-admin.service.ts` (roster = enrollments, not `role + academyId` only), `super-admin.service.ts` |
| Super Admin | `SuperAdminPortalClient.tsx`, `GET/PATCH /api/super-admin/users*` (new) |
| Middleware | `src/middleware.ts` — protect `/account`; `noindex` |
| Tests | `tests/guards.test.ts`, `tests/auth-verification.test.ts`, new post-login + register tests |

Proposed endpoints are **outside** the current 65-route inventory until implemented.

## 09 / Google and payment rules

Use Google Identity Services directly with the existing Veyomint session. Budget ₹0 in additional Google sign-in fees for basic identity only. Existing infrastructure and email costs remain separate. No paid authentication intermediary or access to Gmail, Drive or contacts is needed.

1. Use the Google button in popup mode. Send the returned credential to a proposed POST /api/auth/google on the same origin. Check the origin, session-bound CSRF token and one-time nonce. Rate-limit attempts.
2. Use Google’s server library to check the token signature, expected client ID, issuer and expiry. Check the nonce and require a verified email. Never log credentials.
3. Look up OAuthAccount using provider google and providerAccountId equal to Google’s stable sub claim. The Prisma schema already has this unique pair and an optional passwordHash. Keep the existing user ID for returning users, even when their Google email changes. Do not silently replace the local email.
4. For an unmatched identity, require fresh proof of the existing account and explicit consent before linking a matching email. Never merge by email alone. For a new third-party email where Google cannot establish current mailbox ownership, verify the mailbox separately before granting email-based access.
5. Create a new USER with the selected customerRole and its OAuthAccount together, or reuse the linked user after checking account status. During the first release keep staff sign-in on the existing method. Before granting staff access to a Google-only account, require the owner to set up and verify that method. Issue the normal revocable session and validate the return path.

In Profile, require recent authentication to link or disconnect Google. Prevent removal of the last usable sign-in method. For a Google-only account, offer to verify email and set a password first.

**Rollout exception** — A staff member uses email and password until staff Google sign-in is enabled. Explain this before promoting anyone.

### Google sign-in setup (proposed)

1. In Google Auth Platform, configure branding, audience, support contact and privacy links. Create a Web application client for production and a separate one for development.
2. Register https://veyomint.com and https://store.veyomint.com as production JavaScript origins. Use http://localhost:3000 for development and test the Store locally at /store. Origins contain no page path.
3. Configure NEXT_PUBLIC_GOOGLE_CLIENT_ID for the button and GOOGLE_CLIENT_ID for server validation with the same environment-specific client ID. The popup ID-token flow needs no client secret in the browser.
4. Test new signup, returning login, an existing password account, a canceled popup, an expired token and an attempt to disconnect the only login method. Confirm a buyer keeps the cart and a student keeps the original enrollment. Verify that staff roles cannot be acquired by email matching.
5. Keep email login available if Google is unavailable. Before disabling the button, confirm Google-only users have a working recovery path.

Google documentation — [Web client setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) and [server verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).

These are proposed acceptance criteria. The current checks below come from source inspection. They have not been exercised against a live gateway.

### 1 / Bind Store payment to the right purchase

**Observed** — The Store verify route returns license details without a session check. The service verifies the provider signature and loads the internal order by submitted ID. The reviewed fulfillment function does not compare its saved provider order ID with the supplied one. The Store capture call also omits amount and currency.

**Proposed** — Require the owner session for browser results. Resolve the stored provider order, confirm it belongs to the same purchase and reconcile captured amount and currency. Keep server callbacks independent of browser sessions. If any check fails, grant no access and return no keys. Test with two separate test purchases and confirm each receives only its own assets.

### 2 / Decide when refunds change access

**Observed** — The webhook handles refund.created and refund.processed when a payment order ID is present. processOrderRefund queries Academy Order only. The reviewed code does not establish automatic Store revocation. The runbook lists order.paid, but the reviewed handler has no matching fulfillment branch.

**Proposed** — Record a requested refund as pending review. On confirmed full refund, revoke only access funded by that purchase. A partial refund needs an agreed item or course policy. Until then, send it to staff review. Test a repeated refund and a late capture. Neither should restore revoked access or remove unrelated purchases.

### 3 / Show the exact charge

**Observed** — Store coupon preview can show zero. Order creation enforces a 100-paise minimum. This can turn a free preview into a ₹1 order.

**Proposed** — For paid-only checkout, reject a code that takes the total below ₹1 and explain the minimum before payment. If free promotions are intended, design a separate zero-price claim flow. Recheck the final coupon use when two buyers compete for it. Never raise a confirmed amount silently.

### 4 / Protect the final download and the final seat

**Observed** — The download route checks the count and later increments by ID. Two requests can both see one remaining. Academy checkout checks active enrollments against capacity. A checkout-time count alone cannot reserve a seat.

**Proposed** — Make the quota check and increment one conditional database operation. Only the successful request receives the file redirect. For a limited class, reserve the last seat for a visible, time-limited checkout window. Release expired holds. If capture arrives after a hold expires and the class is full, flag it for placement or refund. Do not silently overbook.

### 5 / Make repeated requests harmless

**Observed** — Store fulfillment returns existing licenses for an already paid order with licenses. That covers a later retry. Simultaneous confirmations still need a concurrency test.

**Proposed** — Use the same retry key for the same checkout attempt and a new one after cart changes. Scope it to the owner and exact order contents. When browser and webhook arrive together, expect one paid order, one coupon use and one license per purchased item.

## 10 / Release checklist

Test | Expected result
---|---
New Buyer signs up via email or Google | Saved BUYER, no student enrollment, Store opens
New Student signs up | Academy opens, paid classroom stays locked until enrolled
Both selected without purchases | Two browsing choices and no empty paid screens
Existing user changes interests | Previous courses and files remain accessible
Signup submits a staff role | Request rejected, no staff access granted
Buyer signs in from the home page | My Downloads opens without a detour through Academy
Student signs in from Store checkout | Original cart and price review appear before any charge
Student buys a file | Both areas appear and lesson progress stays intact
Payment is delayed | A checking message appears and the user can find support
Learner in A becomes admin of B | Can study in A and manage B, but cannot manage A
Admin moves from B to C | Old staff access ends immediately, personal history remains
Admin returns to Personal only | Old admin links are denied, own courses and files still open
Two admins try to remove each other | At least one active Super Admin remains
Existing email entered in Create Admin | Offer Manage Access for the same account, with no duplicate user

**Delivery order** — First prepare the role migration and test existing access. Then release signup choices and login destinations together. Next separate personal and staff permissions and test the migration. Then enable Manage Access. Keep the existing admin creation flow available during rollout.

**Before rollout** — Run the personal and staff tests using two academies and separate accounts. Rehearse Google linking and cancellation, a closed checkout tab, duplicate payment confirmations, the last seat, the last download and a full refund. Check keyboard navigation and mobile layouts. Confirm all old and new routes apply the same access rules.

**Stop and recover** — If staff see the wrong academy or lose personal access, disable new access edits, preserve audit history and reconcile assignments before re-enabling changes. If payments disagree with available access, pause affected checkout and reconcile orders before reopening. Never undo a payment by deleting its record.

**Scope** — This is the product and implementation specification. The checks are acceptance criteria. They have not been run against a deployed version of these changes.

---

## 11 / Implementation phases

Phases align with [06-IMPLEMENTATION-PLAN.md](./06-IMPLEMENTATION-PLAN.md) gates. Complete each phase before the next.

### Phase A — Schema & migration (no UX change yet)

- Add Prisma enums `CustomerRole` (`BUYER`, `STUDENT`, `BOTH`) and extend `UserRole` with `USER`.
- SQL migration: `STUDENT` → `USER` for non-staff rows; map staff `academyId` → `staffAcademyId` for `ACADEMY_ADMIN`.
- Backfill `customerRole` from paid `store_orders` / active `enrollments` where possible; leave `NULL` otherwise.
- Deploy migration; keep old code paths reading `STUDENT` until Phase B code ships (or use DB view / dual-read briefly).

**Gate:** `prisma migrate deploy` on staging; counts match for users, enrollments, orders; no staff locked out.

### Phase B — Signup interests + post-login routing

- Register UI (Buyer / Student / Both) + API validation.
- `resolvePostLoginPath`; wire login + verify-email redirects.
- Stop assigning default `academyId` on `BUYER` registration.
- Thin `/account` page (two CTAs + links to `/academy/dashboard` and `/store/account`) if full hub is not ready.

**Gate:** §10 rows for Buyer/Student signup and checkout `callbackUrl`; Vitest for path resolver.

### Phase C — Staff split (`staffAcademyId`)

- `requireAcademyAdmin` uses `staffAcademyId` only.
- Academy admin student lists/reports use **enrollment** membership in tenant.
- Staff header: **My Account** link to personal area.

**Gate:** §10 “Learner in A becomes admin of B” scenario.

### Phase D — Manage Access (Super Admin Users)

- `GET /api/super-admin/users`, `PATCH .../access` with audit, session revoke, last-super-admin rule.
- UI: Users tab; duplicate email in Create Admin → open Manage Access.

**Gate:** §10 staff promotion/demotion rows; audit log entries.

### Phase E — Google sign-in

- GIS button, `POST /api/auth/google`, Profile link/unlink, staff exception (password until verified).

**Gate:** §09 Google setup checklist + §10 cart/enrollment preservation.

### Phase F — Payment & concurrency (§09)

- Store verify: session owner, provider order match, amount/currency; store refund → license revoke.
- Coupon vs ₹1 minimum; atomic download increment; optional seat hold.

**Gate:** §09 proposed tests; run against Razorpay test mode.

### Documentation sync

After Phase B, update `docs/02-SYSTEM-ARCHITECTURE.md`, `docs/04-API-AND-SECURITY-CONTRACTS.md`, and `AGENTS.md` RBAC lines from `STUDENT` default to `USER` + `customerRole` language.

---

## Related documentation

| Doc | Use |
| --- | --- |
| [01-PRODUCT-AND-DOMAIN-SPEC.md](./01-PRODUCT-AND-DOMAIN-SPEC.md) | Sitemap & Academy product scope |
| [03-POSTGRES-SCHEMA.md](./03-POSTGRES-SCHEMA.md) | Update after Phase A migration |
| [04-API-AND-SECURITY-CONTRACTS.md](./04-API-AND-SECURITY-CONTRACTS.md) | Add register/interests/access routes |
| [09-MULTI-ROLE-ACADEMY-PLAN.md](./09-MULTI-ROLE-ACADEMY-PLAN.md) | Historical multi-role notes — superseded by §08 here for accounts |
| [14-COMPLETE-USER-FLOWS-WITH-DIAGRAMS.md](./14-COMPLETE-USER-FLOWS-WITH-DIAGRAMS.md) | Update diagrams after `/account` ships |