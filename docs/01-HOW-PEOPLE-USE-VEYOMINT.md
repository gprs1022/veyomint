# 01 / How people use Veyomint

One account can hold both a course and a Store purchase. A student needs an enrollment to enter a classroom. A buyer needs a license to download a file. Signing in tells us who they are. Each product checks what they can open.

> **Reading guide —** Start here for the customer experience. Every section maps directly to what is **implemented in code today** (`main`), with visual Mermaid diagrams. Suggested wording changes and **Continue with Google** are explicitly marked *(proposed)*. Examples use fictional people and prices.

## Choose the next step

| Goal | Start here | Successful outcome |
| --- | --- | --- |
| Hire a team | Services → Technology or Creative → Start a project | The team receives a brief with the service attached |
| Fix a product issue | Products → Select app → Support | The inquiry identifies the affected product |
| Apply for a job | Careers → Open role → Apply | A job application is recorded against that opening |
| Find creative talent | Store → Voice artists or Script writers | Compare samples and rates or apply to be listed |
| Buy a ready-made file | Store → Shop → Asset → Cart → Checkout | My Downloads & Licenses contains the purchase |
| Learn a skill | Academy → Course → Checkout | The course opens from My Courses |
| Check proof | Verify license or Verify certificate | A visitor can check a code without entering a private account |

```mermaid
flowchart TD
    START["Visitor arrives on Veyomint"] --> GOAL{"What do they want?"}
    GOAL -->|"Hire a team"| SVC["/services -> Technology or Creative -> /contact"]
    GOAL -->|"Fix app issue"| PROD["/products/slug -> /support"]
    GOAL -->|"Apply for job"| CAR["/careers/slug -> Apply"]
    GOAL -->|"Find talent"| TAL["/store/voice-artists or /store/script-writers"]
    GOAL -->|"Buy a file"| BUY["/store/shop -> Cart -> Checkout -> /store/account"]
    GOAL -->|"Learn a skill"| ACA["/academy -> Course -> Checkout -> Classroom"]
    GOAL -->|"Check proof"| VER["/store/verify-license or /certificates/verify/code"]
```

---

## 1 / A client needs a custom animation

Meera likes a portfolio example. She needs a finished 30-second animation, so send her to Creative Studio (`/services/creative`, `+91 88158 28455`). If she wants a source file to animate herself, offer **Browse Asset Store** (`/store`) instead.

1. Let her compare relevant work, production rates, and the service description. Use Technology Studio (`/services/technology`, `+91 74711 78742`) for an app or website.
2. Carry the chosen studio, service, and inquiry type into `/contact` (e.g., `/contact?service=2d-animation` preselects `animation`). Show the selection so she can correct it. *(Suggested prompt — “What do you need, and when do you need it?”)*
3. Validate the form (`POST /api/inquiries`). Save the inquiry in `contact_inquiries` and queue an admin email in `outbox_jobs`. Confirm the saved request even if email is delayed.
4. The Super Admin opens **CMS → Inquiries** (`/admin/cms`). *(Suggested handoff — assign one person to reply, record the reply, and close only after the next step is clear.)*

**Suggested confirmation** — “We received your animation brief. We’ll reply using the contact details you provided.” If saving fails, keep the draft and offer Try again. Avoid promising a response deadline unless the team has agreed to one.

**Other entry points** — Blog articles (`/blog`), location pages (`/locations`), team profiles (`/team`), and portfolio cases (`/portfolio`) help visitors choose. Product privacy pages (`/products/[slug]/privacy`) answer policy questions. Product support carries `productSlug` into the request. A job application (`/careers/[slug]`) belongs to its vacancy; duplicate email applications return `409 Conflict` without creating a second record.

```mermaid
flowchart LR
    PORT["/portfolio/animation"] --> NEED{"Finished video or source file?"}
    NEED -->|"Finished 30s video"| CREA["/services/creative (+91 88158 28455)"]
    NEED -->|"Source file"| STORE["/store (Browse Asset Store)"]
    CREA --> CON["/contact?studio=creative&service=2d-animation"]
    CON -->|"POST /api/inquiries"| DB["contact_inquiries + outbox_jobs"]
    DB --> ADMIN["Super Admin: /admin/cms -> Inquiries"]
    DB --> MAIL["Resend Admin Alert Email"]
```

---

## 2 / A new buyer signs in during checkout

Arjun adds a character rig on his phone. He has no account yet. Both checkouts (`/store/checkout` and `/academy/checkout/[slug]`) let him **sign in or register in place**.

1. Create the account (`POST /api/auth/register` → `201`) → redirect to `/verify-email?sent=1&email=...` → open the verification link → **Continue to sign in**.
2. Confirm the email once (`POST /api/auth/verify-email` → `200`). After sign-in, return to the allowed relative `callbackUrl` when available. Otherwise use the role home (`/academy/dashboard`, `/academy-admin`, or `/super-admin`).
3. Show the signed-in email and prefill name/email before payment. If the cart is missing, return to Shop with a clear message.

| Situation | Current / Suggested Experience |
| --- | --- |
| Correct password, email unverified | `403 EMAIL_NOT_VERIFIED` — “Verify your email to continue.” Shows **Resend verification email** button |
| Incorrect credentials | `401 Unauthorized` — “Invalid email or password.” Keeps verification status private |
| Forgot password | `200 OK` — “If an account exists for that email, we sent a password reset link. Check your inbox.” Single-use link revokes all active sessions |
| Link missing, expired, or used | Shows alert + **Request a new reset link** (`/forgot-password`) and **Back to Sign In** (`/login`) |
| Too many attempts | `429 Rate Limited` with `Retry-After` header |
| Email opened on another device | *(Suggested wording)* “Email verified. Return to the browser where you started checkout and sign in.” |

> **Cart Scope Note:** The Store cart lives in browser `localStorage` (`veyomint-store-cart-v1`) on this exact site. `AUTH_COOKIE_DOMAIN=".veyomint.com"` lets a single session recognize Arjun across `veyomint.com` and `store.veyomint.com`, while the cart itself stays on the original domain.

```mermaid
sequenceDiagram
    actor Arjun
    participant UI as Checkout Auth Gate
    participant API as /api/auth/*
    participant DB as PostgreSQL + Outbox
    participant Email as Resend (noreply@veyomint.com)

    Arjun->>UI: Click Checkout (Cart saved in localStorage)
    UI-->>Arjun: Inline Create Account / Sign In tabs
    Arjun->>UI: Submit registration
    UI->>API: POST /api/auth/register
    API->>DB: Save User (unverified) + Token + OutboxJob
    API->>Email: Send verification email
    API-->>UI: 201 -> /verify-email?sent=1
    Email-->>Arjun: Verify your Veyomint email address
    Arjun->>UI: Open verification link
    UI->>API: POST /api/auth/verify-email
    API-->>UI: 200 OK -> Continue to Sign In
    Arjun->>UI: Sign in -> callbackUrl=/store/checkout
    UI-->>Arjun: Prefilled Name & Email, Cart still intact
```

### Continue with Google *(proposed — not yet implemented in code)*

On Login, Register, and both checkout screens, show Google’s “Continue with Google” button above a divider labeled “or use email”. Keep the password form available.

1. Arjun selects Google and chooses an account. Show the selected email when he returns to checkout.
2. If already linked, open his existing account. For a new account, confirm any required details and terms. No Veyomint password is required.
3. If the email already belongs to an unlinked account, ask him to sign in using his existing method, then confirm Link Google in Profile. This keeps his courses and downloads together.
4. Return to the same cart or course. Sign-in never starts a payment. If he closes the Google window, keep his place and let him retry or use email.

---

## 3 / Arjun buys and downloads a rig

`Shop → Preview → Add to cart → Review cart → Sign in → Confirm total → Pay → My Downloads & Licenses`

1. Preserve search (`?q=`) and sort (`?sort=`) when switching category pills. On mobile (`360px`), allow horizontal category scrolling. Render character sheets/rigs/bundles with `object-contain` so heads and feet are never cropped.
2. Before **Add to Cart**, show file format, pack info, price, discount badge, and English/Hindi license terms (`no resale / no redistribution`).
3. Open the slide-over cart drawer with **View Cart** and **Checkout**. At checkout, prefill name and email. Show **one removable coupon pill** (`LAUNCH20 [× Remove]`).
4. **Example —** A ₹600 rig plus a ₹400 background totals ₹1,000. A valid `20%` coupon saves ₹200 → **Pay ₹800**. To change codes, remove the first one. Attempting to stack a second code returns `400` in a red alert (`Only one coupon can be used per order`).
5. After HMAC-verified payment (`POST /api/store/checkout/verify`), mark `StoreOrder` `PAID`, generate unique 16-char license code(s) (`XXXX-XXXX-XXXX-XXXX`, excluding `0, O, 1, I`), and direct him to **My Downloads & Licenses** (`/store/account`) with **My Academy Courses** nearby.

**Payment interruption** — If Arjun’s bank shows a debit while the browser closes, the shared webhook (`POST /api/webhooks/razorpay`) still fulfills the `StoreOrder` idempotently. *(Suggested message on return: “We’re checking your payment. Please don’t pay again. Keep your order number.”)*

**Failed download** — `GET /api/store/download/[licenseId]` increments `downloadCount` before redirecting to the protected file URL. If a connection drops on the last attempt, the buyer contacts Store Support (`+91 88158 28455`) with their order number; a used-up quota alone does not invalidate ownership.

**Copyright claim** — Open `/store/verify-license`, enter the 16-char key, confirm the asset and masked buyer name (`maskBuyerName`), copy the dispute reply, and follow the 4-step YouTube dispute guide. *(The platform reviewing the claim decides the outcome.)*

```mermaid
flowchart TD
    S1["/store/shop (Search, Pills, Auto-Sort)"] --> S2["/store/shop/slug (Specs, object-contain, EN+HI Terms)"]
    S2 -->|"Add to Cart"| S3["Cart Drawer (localStorage)"]
    S3 --> S4["/store/cart -> /store/checkout"]
    S4 --> S5{"Signed in?"}
    S5 -->|"No"| S6["Inline Create Account / Sign In"]
    S6 --> S4
    S5 -->|"Yes"| S7["Prefilled Billing + 1 Removable Coupon"]
    S7 --> S8["POST /api/store/checkout -> Razorpay Modal"]
    S8 --> S9["POST /api/store/checkout/verify (HMAC)"]
    S8 -.->|"Fallback if tab closed"| WH["POST /api/webhooks/razorpay"]
    S9 --> S10["StoreOrder PAID + AssetLicense Key"]
    WH --> S10
    S10 --> S11["/store/account (Download Proxy, Quota Checked)"]
    S10 --> S12["/store/verify-license (Masked Name + YT Dispute)"]
```

---

## 4 / A student joins a course

Nisha wants a weekend class. She checks the syllabus, price, and remaining seats on `/academy/courses/[slug]`. *(Suggested addition — show the batch time and time zone before payment.)*

| Course state | Primary action | What happens next |
| --- | --- | --- |
| Already enrolled | Open Course Workspace | Goes directly to `/academy/dashboard/[courseSlug]`, even if new enrollment closed |
| Closed or full (`seatsFull`) | Enrollment Closed | Hides Pay and offers `/contact` to ask about the next batch |
| Available, signed out | Enroll & Unlock Access | Inline Register / Sign In on `/academy/checkout/[slug]` |
| Available, signed in | Review & Pay | Server creates Razorpay order (`POST /api/academy/checkout`) |
| Payment confirmed & active | Open Workspace | Shows assigned academy, batch, WhatsApp/Telegram invites, and classes |
| Paid but classroom missing | Contact Support | Shared webhook handles fulfillment; keep order reference before paying again |

**Classroom sections (`/academy/dashboard/[courseSlug]`)**

1. **Community** — Permitted WhatsApp & Telegram invite links (internal admin notes filtered out).
2. **Classes** — Upcoming live classes (IST) + recorded replays & project files.
3. **Learn & Practice** — Modules/lessons with progress tracking, study materials, assignments, and assessments.
4. **Track & Account** — Attendance count, announcements, certificates (`/certificates/verify/[code]`), support tickets, `/academy/billing` (**Print / Save PDF**), `/academy/profile`, and **My Store Downloads** cross-link.

```mermaid
flowchart TD
    CAT["/academy"] --> CRS["/academy/courses/slug"]
    CRS --> ENR{"Already Enrolled?"}
    ENR -->|"Yes"| WS["/academy/dashboard/courseSlug"]
    ENR -->|"No"| CHK["/academy/checkout/slug"]
    CHK --> OPEN{"Open & seats left?"}
    OPEN -->|"No"| FULL["Closed / Full -> Contact"]
    OPEN -->|"Yes"| AUTH{"Signed in?"}
    AUTH -->|"No"| GATE["Inline Register / Sign In"]
    GATE --> CHK
    AUTH -->|"Yes"| RZP["Razorpay Checkout -> Verify HMAC"]
    RZP --> WS
    WS --> BILL["/academy/billing (Print / Save PDF)"]
    WS --> CERT["/certificates/verify/code (Public Proof)"]
```

---

## 5 / A voice artist or script writer wants to be listed

Riya chooses **Voice artists → Apply** (`/store/voice-artists/apply`). A writer uses **Script writers → Apply** (`/store/script-writers/apply`). Both forms create a review request via `POST /api/store/creators/apply`. **Neither path publishes automatically.**

1. Validate the application with Zod, honeypot, and rate limit (`5 / 10m`). Save it in `contact_inquiries` (`voice_artist_application` or `script_writer_application`) and queue an admin email alert in `outbox_jobs`.
2. Super Admin opens **CMS → Inquiries** (`/admin/cms`). *(Suggested checklist — confirm permission to publish, review the sample URL, and agree on rate/unit.)*
3. In **Store Manager** (`/admin/store`), create the approved profile (`CREATE_VOICE_ARTIST` or `CREATE_SCRIPT_WRITER`).
4. Verify the public roster on a phone (`360px`) — play the audio demo or review script highlights.

```mermaid
flowchart LR
    V["/store/voice-artists"] --> VA["/store/voice-artists/apply"]
    W["/store/script-writers"] --> WA["/store/script-writers/apply"]
    VA -->|"POST /api/store/creators/apply"| API["Zod + Honeypot + Rate Limit"]
    WA -->|"POST /api/store/creators/apply"| API
    API --> DB["contact_inquiries + outbox_jobs"]
    DB --> REV["Super Admin: /admin/cms -> Inquiries"]
    REV -->|"Approved"| PUB["Super Admin: /admin/store -> Publish"]
    PUB --> LIVE["Public Store Roster (Mobile Verified)"]
```

---

## 6 / Staff run a new batch & manage the platform

- **`SUPER_ADMIN` (`/super-admin`):** Creates academies and assigns `ACADEMY_ADMIN` accounts, monitors platform revenue/audit logs, manages SEO (`/super-admin/seo`), Website/Team CMS (`/admin/cms`), and Store Manager (`/admin/store`).
- **`ACADEMY_ADMIN` (`/academy-admin`):** Strictly scoped to their assigned `academyId` — enforced by server-side guards (`assertCourseInAcademy`, `assertBatchInAcademy`, `assertTeacherInAcademy`, `assertUserInAcademy`). Manages students, batches, teachers, classes, materials, attendance, grading, assessments, invoices, certificates, tickets, and formula-safe CSV export.
- **Example — Batch Transfer:** Nisha moves from mornings to weekends. Verify both batches belong to her academy and the target matches her course, check seat capacity, update assignment, and verify her workspace shows the new schedule.

```mermaid
flowchart TD
    SA["SUPER_ADMIN (/super-admin)"] --> AC["Academies & Academy Admins"]
    SA --> CMS["Website & Team CMS (/admin/cms)"]
    SA --> SEO["SEO & Locations (/super-admin/seo)"]
    SA --> STM["Store Manager (/admin/store)"]
    SA --> AA["Academy Operations (/academy-admin)"]
    AA --> OPS["Scoped to Assigned academyId Only"]
    OPS --> O1["Students & Batch Transfer (FK Guards)"]
    OPS --> O2["Courses, Teachers, Live Sessions"]
    OPS --> O3["Materials, Attendance, Grades, Certificates"]
    OPS --> O4["Formula-Safe CSV Export"]
```

---

## Design review checklist (before any handoff)

- Give each screen **one obvious next action**. Pair every empty or failed state with a useful recovery action.
- Preserve form values after errors except passwords and sensitive fields. Place errors next to the affected input with `role="alert"`.
- Test keyboard focus in drawers and dialogs, return focus on close, and pair color with text for errors/status.
- Check **both Light and Dark themes** at `360×844` mobile, `900×900` tablet, and `1440×900` desktop using semantic CSS tokens (`--bg-*`, `--text-*`, `--border-*`, `--accent-*`).
- Keep navigation usable while the 3D hero loads or when `prefers-reduced-motion` is enabled.
