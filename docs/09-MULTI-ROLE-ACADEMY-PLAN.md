# 09 — Phased Plan: Multi-Role Academy & Batches Enhancement (`veyomint.com`)

> **Design Principle:** Keep the existing student Academy journey (**Catalog → Verify Email → Checkout/Pay → My Courses → WhatsApp/Telegram & Regular Classes**) simple, fast, and uninterrupted on `veyomint.com`, while introducing multi-tenancy (`Academy`), `Batches`, the 3-role RBAC hierarchy, and richer LMS features in safe, backward-compatible phases.

---

## 1. Target Role & Tenant Model (Strict 3-Role Constraint)

| Role | Scope | Primary Dashboard | Access Boundary |
| --- | --- | --- | --- |
| **`SUPER_ADMIN`** | Entire Platform + Website CMS | `/super-admin` (migrated from `/admin`) | Full access across all academies, platform billing, global settings, and CMS |
| **`ACADEMY_ADMIN`** | Assigned `academyId` only | `/academy-admin` | Strictly isolated to `WHERE academy_id = session.user.academyId` |
| **`STUDENT`** | Assigned Academy + Enrolled Batches/Courses | `/academy/dashboard` | Only enrolled courses, assigned batch communities/classes, and own records |

> Zero additional authentication roles will be introduced; instructors/teachers are modeled as assignable **Academy Resources** (`TeacherProfile` linked to `academyId`, optional user reference without creating a 4th auth role).

---

## 2. Phased Implementation Roadmap

### Phase A — Multi-Tenant Foundation, 3-Role RBAC & Batches (Core Migration)
**Goal:** Add `Academy` isolation, `Batches`, and the 3-role redirect/RBAC structure with **zero breaking changes** to the existing simple Academy flow.

1. **Prisma Schema & Zero-Downtime Backfill Migration:**
   - Add `Academy` model (`id`, `slug`, `name`, `logoUrl`, `status` [`PENDING` | `ACTIVE` | `SUSPENDED` | `DEACTIVATED`], `planTier`, `brandingJson`, `settingsJson`).
   - Evolve `UserRole` enum (`ADMIN` → `SUPER_ADMIN`, add `ACADEMY_ADMIN`, keep `STUDENT`), add nullable `academyId` on `User` (`null` for `SUPER_ADMIN`, required for `ACADEMY_ADMIN`, assigned for `STUDENT` when scoped to an academy).
   - Add `academyId` FK + composite indexes to `Course`, `Enrollment`, `Order`, `ClassSession`, `AdminAuditLog`, and `OutboxJob`.
   - Add **`Batch`** model (`id`, `academyId`, `courseId`, `name`, `startsAt`, `endsAt`, `maxSeats`, `whatsappInviteUrl`, `telegramInviteUrl`, `instructorName`, `isEnrollmentOpen`, `status`).
   - Link `Enrollment.batchId` (nullable during transition / auto-assigned to the course's active default batch on checkout) and `ClassSession.batchId` (so batches can have their own WhatsApp/Telegram links and class schedule while preserving course-level fallback).
   - **Data Backfill:** Create a default **`Veyomint Academy`** row (`slug: "veyomint"`, `status: ACTIVE`) and link all existing `Course`, `Enrollment`, `Order`, and `ClassSession` records cleanly.
2. **Auth, Login Redirects & Guards (`src/lib/auth/guards.ts`, `src/app/api/auth/login/route.ts`):**
   - Enforce academy active status check (`academy.status === ACTIVE`) for `ACADEMY_ADMIN` and `STUDENT` logins/sessions.
   - Auto-redirect after login: `SUPER_ADMIN` → `/super-admin`, `ACADEMY_ADMIN` → `/academy-admin`, `STUDENT` → `/academy/dashboard`.
   - Replace single `requireAdmin()` with `requireSuperAdmin()` and tenant-enforced `requireAcademyAdmin(targetAcademyId?)` + `requireEnrolledStudent(courseId, batchId?)`.
3. **Updated Student Dashboard Context (`/academy/dashboard` & `/academy/dashboard/[courseSlug]`):**
   - Show the student's **Assigned Academy** badge/header (`Veyomint Academy` or assigned tenant) and **Batch Card** (batch name, cohort dates, instructor, batch-specific WhatsApp/Telegram invites, and batch live class schedule) while keeping the UI clean and distraction-free.

**Verification Gate A:**
- `ACADEMY_ADMIN` of Academy A receives `403` when requesting/mutating Academy B's courses, batches, students, or orders.
- Suspended academy immediately blocks `ACADEMY_ADMIN` and `STUDENT` access (`403`).
- Existing checkout -> verify -> workspace flow continues to pass E2E seamlessly with default batch auto-assignment.

---

### Phase B — Super Admin & Academy Admin Dashboards
**Goal:** Give `SUPER_ADMIN` and `ACADEMY_ADMIN` dedicated, role-scoped workspaces and navigation shells.

1. **Super Admin Dashboard (`/super-admin`):**
   - **Academy Lifecycle Manager:** Create, approve, suspend, and deactivate academies (`PENDING` / `ACTIVE` / `SUSPENDED` / `DEACTIVATED`).
   - **Academy Admin Provisioning:** Create `ACADEMY_ADMIN` accounts, reset/suspend accounts, and assign to an academy.
   - **Platform Analytics & Subscriptions:** Cross-academy revenue/student/course rollups, SaaS subscription tier tracking (`planTier`, billing status), and exportable platform reports.
   - **Global Announcements, Audit Logs & Website CMS:** Platform-wide notices, filterable `admin_audit_logs`, global site settings, and existing Website CMS (`/super-admin/cms`).
2. **Academy Admin Dashboard (`/academy-admin`):**
   - **Academy Branding & Profile:** Logo, colors/tagline, support contact email.
   - **Student Directory:** Register, approve, edit, suspend, and assign students to courses & batches.
   - **Course, Module, Lesson & Batch Builder:** Full UI for modules, lessons, batches, and assignable **Teacher/Instructor profiles** (`TeacherProfile` model).
   - **Community & Class Schedule Manager:** Per-batch WhatsApp/Telegram invite rotation and live class management.
   - **Academy Reports:** CSV exports for enrollments, revenue/orders, and batch rosters.

**Verification Gate B:**
- Role-based sidebar navigation renders strictly matching `SUPER_ADMIN` vs `ACADEMY_ADMIN` vs `STUDENT`.
- Cross-tenant API fuzz tests confirm zero data leakage between academies.

---

### Phase C — Practical Student & Billing Enhancements (Keep Simple, High Value)
**Goal:** Add high-utility student & finance features without adding heavy academic clutter yet.

1. **Student Profile & Security (`/academy/profile`):** Edit name, WhatsApp/phone, and update password while signed in (revoking other sessions).
2. **Fee Ledger, Pending Dues & Downloadable Receipts (`/academy/billing`):**
   - Invoice/fee ledger model (`FeeInvoice`: paid, partial/installment, pending dues) + printable/PDF payment receipt using `Order.receiptNumber`.
   - Academy Admin dues management & manual payment/receipt recording.
3. **In-App Announcements & Academic Support:**
   - `Announcement` model (platform-wide from Super Admin or academy/batch-scoped from Academy Admin) with unread badge in dashboard.
   - `SupportTicket` model allowing students to message their Academy Admin directly from `/academy/dashboard` and track replies.
4. **Lesson Media & Progress Tracking:**
   - Add optional video/material attachments to `CourseLesson` + `LessonProgress` completion toggle (`%` course progress bar on `My Courses`).

---

### Phase D — Full Academic LMS Modules (Future Expansion)
**Goal:** Add advanced academic workflows incrementally once live cohorts are running smoothly.

1. **Structured Study Materials Repository (`StudyMaterial`):** Videos, PDFs, slides, and downloadable project packs scoped by course/module/batch.
2. **Attendance Tracking (`AttendanceRecord`):** Mark present/absent/late per `ClassSession` in Academy Admin; students view attendance percentage on dashboard.
3. **Assignments, Quizzes & Examinations:**
   - `Assignment` & `AssignmentSubmission` (file link/notes + rubric grade & feedback).
   - `Assessment` / `ExamQuestion` / `AssessmentAttempt` (timed quizzes/exams, auto-scored MCQs + manual grading, results view).
4. **Course Completion Certificates (`Certificate`):**
   - Auto-generated or instructor-issued certificate with unique verification code (`/certificates/verify/[code]`) and downloadable PDF for students.

---

## 3. Track 2 — Creative Studio & Team/Engineer Profiles Migration (Ref: `https://sandeepsinghs.netlify.app/`)

> **Rule:** Migrate only verified real projects, images, metrics, and profiles from `https://sandeepsinghs.netlify.app/` (and existing `gprspradeep.netlify.app` data for Engineering). Flag unavailable items cleanly rather than fabricating placeholder employees, GitHub repos, or dates.

### Reference Website Audit Summary (`https://sandeepsinghs.netlify.app/`)

- **Verified Team Profile Found (1 person):** **Sandeep Singh** — Senior 2D Animator at Veyomint (`Dec 2025 – Present`, Noida, UP), creator of `@ToonAcharya` & `@ScaryCrow-v8v`, photo `/images/sandeep-profile.jpg` (`1024×1024`), 14 animation skills, LinkedIn (`https://www.linkedin.com/in/sandeep-singh-3a7297456/`), YouTube channels, Instagram (`@toonacharya`), Telegram (`https://t.me/Toonacharya`), and verified YouTube milestones (`464.4K+` Scary Crow views, `456K+` on *Chalawa*, `113+` Toon Acharya videos).
- **Verified Creative Studio Projects Found (5 flagship series + 12 character sheets):**
  1. `छलावा, काला चक्र & काले तंत्र में कैद रेडियो` (`HORROR & SUSPENSE`, YouTube `YfWSIVbwI0M`)
  2. `रहस्यमयी लकड़हारा — पिछले जन्म का कर्ज` (`INDIAN STORYTELLING`, YouTube `tS38Fz0OXXo`)
  3. `राजा का भ्रम — विधि का विधान` (`CHARACTER ANIMATION`)
  4. `गरीब पाव भाजी वाला & गाँव की बारिश` (`ANIMATION PROCESS`, YouTube `JcdTvEp4GPY`)
  5. `प्रेमानंद जी 2D & StoryCutout Studio` (`EXPERIMENTAL ANIMATION`, YouTube `DFtDGKD61lM`)
- **Flagged Unavailable / Discrepant Information (Do Not Invent):**
  1. Only **1 person** (Sandeep Singh) is on `sandeepsinghs.netlify.app`; no additional engineers/employees are listed there (engineering profiles must come from verified Veyomint records, starting with founder **Pradeep Singh**).
  2. **No GitHub URL** exists on `sandeepsinghs.netlify.app` (including for `StoryCutout Studio` / `Antigravity Puppet Studio`). Leave `githubUrl` empty/`null` unless supplied by the team.
  3. **No certifications, formal awards, education years, or pre-Dec-2025 employers** are published.
  4. **Project 03 Video Discrepancy:** On `sandeepsinghs.netlify.app`, `/work/raja-ka-bhram` embeds YouTube video `OkMJzjnFtuQ` (which is the *RahasyaMayi Lakadhara* tutorial). Confirm or supply the dedicated *Raja Ka Bhram* video URL before publishing its embed.
  5. **Social Counter Drift:** Copy mentions `65` Instagram posts while the live widget shows `71 posts` (`40 followers`); avoid hardcoding volatile counters or refresh cleanly in CMS.
  6. **SPA Direct-Route 404 on Reference Site:** Direct refresh of `/work` returns `404` on Netlify; our Next.js SSR/ISR routes fix this natively.

---

### Phase C1 — Schema Extensions & Verified Media Migration
1. **Team Member Profile Schema Upgrade (`prisma/schema.prisma`):**
   - Extend `TeamMember` (preserving existing fields) with optional structured columns: `specialization` (`String?`), `location` (`String?`), `experience` (`Json @default("[]")`: `[{ company, role, location, period, highlights }]`), and `achievements` (`Json @default("[]")`: `[{ title, subtitle, metric, url }]`), keeping `capabilities` (skills) and `socialLinks` (`LinkedIn`, `GitHub`, `Portfolio`, `YouTube`).
2. **Project / Case Study Upgrade (`prisma/schema.prisma` & `cms.types.ts`):**
   - Extend `caseStudy` Zod schema (`src/modules/cms/cms.types.ts`) cleanly to support `galleryImages: string[]`, `creativeDiscipline: string`, `durationLabel: string`, `frameRate: string`, and `youtubeEmbedId: string`.
3. **Local Static Asset Mirroring (`public/creative/` & `public/team/`):**
   - Download & verify all Creative Studio thumbnails, storyboard frames, and Sandeep Singh's profile photo (`sandeep-profile.jpg`) into `d:\veyomint\public\` (never hotlinking external Netlify URLs in production).

### Phase C2 — Creative Studio Portfolio & Super Admin Management
1. **Creative Studio Showcase (`/services/creative`, `/portfolio/animation`, `/portfolio/[slug]`):**
   - Seed the 5 audited Creative Studio projects (`StudioType.CREATIVE`) with real thumbnails, storyboard galleries, character design sheets, and safe YouTube embeds (resolving Project 03's video link first).
   - Organize cleanly by Creative Studio categories (`Horror & Suspense`, `Indian Storytelling`, `Character Animation`, `Animation Process`, `Experimental & Shorts`) with an improved dark/light responsive UI (no raw copying of reference styling).
2. **Super Admin CRUD (`/admin/cms` → `/super-admin/cms`):**
   - Ensure full add/edit/delete/publish/featured/sort-order controls in `CmsCollectionEditor` (`cms-schemas.ts`) including `galleryImages`, `youtubeEmbedId`, and `creativeDiscipline`.

### Phase C3 — Team & Engineering Profiles (`/team` & `/team/[slug]`)
1. **Dynamic Profiles Directory & Detail View:**
   - Seed **Pradeep Singh** (Leadership / Software Engineering & Creative Direction) + **Sandeep Singh** (Creative Studio / Senior 2D Animator) with full verified biographies, technical/creative skills, work experience, and projects/achievements.
   - Support dedicated profile view (`/team/[slug]` or rich expandable cards) showing photo, full name, designation, department, specialization, bio, skills, work experience, projects/achievements, and LinkedIn / GitHub / Portfolio / YouTube links (conditionally hiding empty links like missing GitHub).
2. **Super Admin Profile Controls:**
   - Update `upsertTeamMemberSchema` and `team` editor config in `/admin/cms` so Super Admin manages visibility (`PUBLISHED`/`DRAFT`/`ARCHIVED`), department assignment, skills, experience, achievements, social links, and display `sortOrder` dynamically.

---

## 4. Recommended Execution Order

1. **Now (`veyomint.com` live):** Complete production launch ops in [08-LAUNCH-CHECKLIST.md](./08-LAUNCH-CHECKLIST.md) (Resend `veyomint.com` DNS, admin password rotation, WhatsApp/Telegram links, Razorpay live switch).
2. **Next — Content & Brand Trust (Phases C1–C3):** Migrate real Creative Studio projects & assets from `https://sandeepsinghs.netlify.app/` and launch the structured **Team & Engineering Profiles** section (immediately strengthens agency conversion with zero changes to Academy auth/checkout!).
3. **Then — Multi-Role Academy Core (Phase A):** Add `Academy`, `Batch`, 3-role `UserRole` (`SUPER_ADMIN`, `ACADEMY_ADMIN`, `STUDENT`), and assigned academy/batch context on login & `/academy/dashboard` while keeping the student enrollment flow simple.
4. **Later — Full Multi-Tenant Dashboards & LMS (Phases B → C → D):** Roll out `/super-admin` & `/academy-admin` workspaces, fee receipts/profiles/support/announcements, and attendance, exams, and certificates.
