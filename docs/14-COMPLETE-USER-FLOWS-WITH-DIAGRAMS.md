# 14. Complete User Flow Diagrams — Entire Veyomint Platform

Every end-to-end user journey across **`veyomint.com`**, **`store.veyomint.com`**, **Veyomint Academy**, **Auth**, **Payments**, and **Multi-Role Admin Portals** — illustrated with Mermaid diagrams matching the actual codebase.

---

## 1. Master Platform Entry & Role Routing

```mermaid
flowchart TD
    V["Visitor arrives"] --> HOST{"Which domain?"}
    HOST -->|"veyomint.com"| PUB["Main Marketing, Studios, Portfolio, Blog, Academy"]
    HOST -->|"store.veyomint.com"| STORE["Middleware rewrites to /store/*"]

    PUB --> AUTH{"Protected route?"}
    STORE --> AUTH
    AUTH -->|"No"| VIEW["Render Public / Store Page"]
    AUTH -->|"Yes, no cookie"| LOGIN["Redirect 307 to /login?callbackUrl=..."]
    LOGIN --> ROLE{"User Role"}

    ROLE -->|"STUDENT"| SDASH["/academy/dashboard or callbackUrl"]
    ROLE -->|"ACADEMY_ADMIN"| AADASH["/academy-admin (Tenant-Scoped)"]
    ROLE -->|"SUPER_ADMIN"| SADASH["/super-admin (Platform-Wide)"]

    SDASH --> STOREACC["Cross-link: My Store Downloads (/store/account)"]
    STOREACC --> SDASH
```

---

## 2. Public Discovery, Project Inquiry & Careers Flow

```mermaid
flowchart LR
    HOME["/ (3D Hero & Showcase)"] --> TECH["/services/technology (+91 74711 78742)"]
    HOME --> CREA["/services/creative (+91 88158 28455)"]
    HOME --> PROD["/products/slug (Privacy & Support)"]
    HOME --> BLOG["/blog/slug (SEO Articles)"]
    HOME --> LOC["/locations/city"]

    TECH -->|"Start a Project"| CON["/contact?service=..."]
    CREA -->|"Start a Creative Project"| CON
    CREA -->|"Browse Asset Store"| STHOME["/store"]
    PROD -->|"Support Form"| SUP["POST /api/inquiries"]

    CON -->|"POST /api/inquiries"| DB["contact_inquiries + outbox_jobs"]
    DB --> EMAIL["Admin Alert Email (Resend)"]

    CAR["/careers/slug"] -->|"POST /api/careers/slug/apply"| APP["job_applications + outbox_jobs"]
    APP --> EMAIL
```

---

## 3. Authentication, Email Verification & Password Reset Flow

```mermaid
sequenceDiagram
    actor User
    participant UI as Next.js Auth UI
    participant API as /api/auth/*
    participant DB as PostgreSQL + Outbox
    participant Email as Resend (noreply@veyomint.com)

    User->>UI: Submit /register
    UI->>API: POST /api/auth/register
    API->>DB: Create User (emailVerifiedAt = null) + VerificationToken + OutboxJob
    API->>Email: tryDispatchOutboxJobNow()
    Email-->>User: Primary Inbox: "Verify your Veyomint email address"
    API-->>UI: 201 Created -> /verify-email?sent=1

    Note over User,API: Pre-verification login attempt
    User->>UI: Submit /login with valid password
    UI->>API: POST /api/auth/login
    API-->>UI: 403 EMAIL_NOT_VERIFIED + "Resend verification email" button

    Note over User,API: Wrong password on unverified account
    User->>UI: Submit /login with wrong password
    API-->>UI: 401 Unauthorized (does not leak verification state)

    User->>UI: Click email link (/verify-email?token=...)
    UI->>API: POST /api/auth/verify-email
    API->>DB: Mark token consumed + set emailVerifiedAt
    API-->>UI: 200 OK -> "Continue to Sign In"

    User->>UI: Sign in at /login?verified=1
    UI->>API: POST /api/auth/login
    API->>DB: Create Session record
    API-->>UI: 200 OK + HttpOnly veyomint_session cookie
```

### Password Reset State Flow

```mermaid
stateDiagram-v2
    [*] --> ForgotForm: Click "Forgot password?"
    ForgotForm --> TokenQueued: POST /api/auth/forgot-password (200 anti-enum)
    TokenQueued --> ResetPage: Click link (/reset-password?token=...)
    ResetPage --> MissingToken: No token in URL
    MissingToken --> ForgotForm: Click "Request a new reset link"
    ResetPage --> PasswordUpdated: POST /api/auth/reset-password (200)
    PasswordUpdated --> Login: Redirect /login?reset=1 (all old sessions revoked)
```

---

## 4. Veyomint Academy — Student Enrollment & Workspace Flow

```mermaid
flowchart TD
    CAT["/academy (Course Catalog)"] --> DET["/academy/courses/slug"]
    DET -->|"Already Enrolled"| WS["/academy/dashboard/courseSlug"]
    DET -->|"Not Enrolled"| CHK["/academy/checkout/slug"]

    CHK --> SEATS{"isEnrollmentOpen & seats left?"}
    SEATS -->|"No"| CLOSED["Show Closed / Full Notice + Contact Link"]
    SEATS -->|"Yes"| LOGGED{"Signed in?"}
    LOGGED -->|"No"| GATE["Inline Create Account / Sign In"]
    GATE --> CHK
    LOGGED -->|"Yes"| PAY["POST /api/academy/checkout -> Razorpay Modal"]

    PAY --> VER["POST /api/academy/checkout/verify"]
    VER -->|"HMAC Valid"| GRANT["TX: Order PAID + Enrollment ACTIVE + Outbox Email"]
    GRANT --> WS

    WS --> RES1["WhatsApp & Telegram Invite Links"]
    WS --> RES2["Upcoming & Recorded Live Classes"]
    WS --> RES3["Lessons, Materials, Assignments, Quizzes, Attendance"]
    WS --> RES4["Certificate & Support Tickets"]
    DET --> BILL["/academy/billing (Invoices + Print / Save PDF)"]
```

---

## 5. Creative Store (`store.veyomint.com`) — Buyer Journey

```mermaid
flowchart TD
    ENTRY["veyomint.com Studios -> Creative Store OR store.veyomint.com"] --> SHOP["/store/shop (Search, Category Pills, Auto-Sort)"]
    SHOP --> PDP["/store/shop/slug (Specs, object-contain Sheet, EN+HI License)"]
    PDP -->|"Add to Cart"| DRAWER["Slide-Over Cart Drawer (localStorage persisted)"]
    DRAWER --> CART["/store/cart (Step 1: Cart)"]
    CART --> CHK["/store/checkout (Step 2: Checkout)"]

    CHK --> AUTH{"Signed in?"}
    AUTH -->|"No"| INLINE["Inline Create Account / Sign In (Cart Preserved)"]
    INLINE --> CHK
    AUTH -->|"Yes"| PREFILL["Name & Email Auto-Filled"]

    PREFILL --> CPN{"Apply Coupon?"}
    CPN -->|"Valid 1st code"| APPLIED["Show Discount Pill + Remove Button"]
    CPN -->|"Attempt 2nd code"| REJECT["400 Red Alert: Non-stackable"]
    APPLIED --> PAY["POST /api/store/checkout -> Razorpay Modal"]

    PAY --> VERIFY["POST /api/store/checkout/verify"]
    VERIFY --> LIC["TX: StoreOrder PAID + AssetLicense (XXXX-XXXX-XXXX-XXXX)"]
    LIC --> DOWN["/store/account -> GET /api/store/download/licenseId"]
    LIC --> PUBVER["/store/verify-license (Masked Name + YouTube Dispute Guide)"]
```

---

## 6. Store Creator Onboarding Flow (Voice Artists & Script Writers)

```mermaid
flowchart LR
    VA["/store/voice-artists"] --> VAA["/store/voice-artists/apply"]
    SW["/store/script-writers"] --> SWA["/store/script-writers/apply"]

    VAA -->|"POST /api/store/creators/apply"| API["Zod + Honeypot + Rate Limit"]
    SWA -->|"POST /api/store/creators/apply"| API

    API --> DB["Save contact_inquiries + Admin Outbox Email"]
    DB --> REV["Super Admin reviews in /admin/cms Inquiries"]
    REV --> PUB["Super Admin publishes in /admin/store"]
    PUB --> LIVE["Live on /store/voice-artists or /store/script-writers"]
```

---

## 7. Multi-Role Admin Operations Flow

```mermaid
flowchart TD
    SA["SUPER_ADMIN (/super-admin)"] --> SA1["Academies & Subscriptions"]
    SA --> SA2["Academy Admin Accounts"]
    SA --> SA3["Announcements & Audit Logs"]
    SA --> SA4["SEO & Local Search (/super-admin/seo)"]
    SA --> SA5["Store Manager (/admin/store)"]
    SA --> SA6["Website & Team CMS (/admin/cms)"]
    SA --> SA7["Academy Operations (/academy-admin)"]

    AA["ACADEMY_ADMIN (/academy-admin)"] --> AA1["Assigned Academy Branding Only"]
    AA --> AA2["Students & Batch Assignment (Tenant FK Guards)"]
    AA --> AA3["Courses, Batches, Teachers, Live Sessions"]
    AA --> AA4["Materials, Grading, Attendance, Fees, Certificates"]
    AA --> AA5["CSV Export (Formula-Injection Safe)"]

    SA5 --> ST1["Digital Assets CRUD"]
    SA5 --> ST2["Promo Coupons Toggle"]
    SA5 --> ST3["Licenses Revoke / Restore"]
    SA5 --> ST4["Voice Artists & Script Writers"]
```

---

## 8. Shared Razorpay Webhook & Refund Flow

```mermaid
sequenceDiagram
    participant RZP as Razorpay Server
    participant WH as POST /api/webhooks/razorpay
    participant DB as PostgreSQL

    RZP->>WH: Webhook Event + x-razorpay-signature
    WH->>WH: Verify raw-body HMAC-SHA256 (RAZORPAY_WEBHOOK_SECRET)
    alt Invalid or missing signature
        WH-->>RZP: 401 Unauthorized
    else Valid signature
        WH->>DB: Lookup Academy Order by providerOrderId
        alt Found in orders (Academy)
            WH->>DB: fulfillPaidOrder() or processOrderRefund() (revoke Enrollment)
            WH-->>RZP: 200 OK
        else Not in orders -> Lookup store_orders (Store)
            WH->>DB: fulfillStoreOrderTransaction() (generate AssetLicense keys)
            WH-->>RZP: 200 OK (scope: store)
        end
    end
```
