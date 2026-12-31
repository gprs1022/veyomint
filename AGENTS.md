# Veyomint Engineering Standards (`AGENTS.md`)

This repository (`d:\veyomint`) is the full-stack web platform for **Veyomint** (`veyomint.com`) — a **Technology Company & Creator Studio** with an integrated **Veyomint Academy** portal and **Admin Panel**.

## Locked Technology Stack

- **Framework:** Next.js (App Router, TypeScript strict mode)
- **Database:** PostgreSQL
- **ORM & Migrations:** Prisma (with explicit migrations; never `db push` in production)
- **Validation:** Zod at every API, Server Action, and environment boundary
- **Styling:** Tailwind CSS with centralized design tokens and accessible UI primitives
- **Testing:** Vitest (unit/integration) + Playwright (critical E2E flows)

## Non-Negotiable Architecture Rules

1. **No Hardcoded Content for Dynamic Entities:** Services, projects, products, blog posts, FAQs, team members, jobs, courses, class schedules, and community links live in PostgreSQL and are managed via `/admin`.
2. **Server-Side Authorization Everywhere:** Never rely on hidden UI routes. Every `/admin` action/endpoint must call `requireAdmin()`, and every paid Academy resource (WhatsApp invite, Telegram invite, class links) must call `requireEnrolledStudent(courseId)` on the server.
3. **Payment Integrity:** Course enrollments are granted **only** after server-side payment signature verification and idempotent webhook processing inside a PostgreSQL transaction. Never trust client-side payment success redirects alone.
4. **Honest Attribution & Zero Slop:** Never invent fake team members, fake client logos, fake testimonials, or unverified metrics. Follow `docs/05-CLEAN-SEED-DATA.md`.
5. **Modular Boundaries:** Keep route handlers and pages thin. Domain logic belongs in `src/modules/<domain>/`, database queries in `src/modules/<domain>/*.repo.ts`, and validation in `src/modules/<domain>/*.schema.ts`.

## Agent Workflow & Reporting Governance

1. **Analyze Before Editing:** Read the existing implementation, related modules, and applicable rules/skills before proposing or making any code change. Preserve existing architecture, security, business logic, design tokens, and working functionality.
2. **Minimal Scoped Changes:** Implement only the requested changes — no unsolicited refactors, extra features, or unrelated edits.
3. **Update Relevant Documentation:** When routes, contracts, schemas, environment variables, test counts, or workflows change, update the matching `docs/`, `README.md`, or Postman collection in the same task.
4. **Verify & Report (Hinglish + English):** Run applicable automated checks (`typecheck`, `lint`, `test`, and security/regression review via `.agents/skills/anti-slop-review/SKILL.md`), then report actual verification results, affected files, risks, and blockers clearly in **Hinglish + English**. Never claim a check passed unless it actually ran.

## Design system

- Follow [DESIGN.md](./DESIGN.md) (VoltAgent: dark-only UI, `#101010` canvas, hairline borders, single green accent `#00d992`, Inter + JetBrains Mono). Use its tokens through the CSS variables in `src/app/globals.css`; never hard-code hex, px or font values.
- `--accent-creative*` is the one green accent (primary actions and status only, never body text). `--accent-tech*` is a legacy name that now resolves to neutral ink.
- DESIGN.md decides the look, not the content: page structure, copy and pictures come from Veyomint itself.

## Cursor agent rules (Ponytail + Unslop)

Vendored upstream clones live under `vendor/` (see [vendor/README.md](./vendor/README.md)). Cursor loads:

| Rule | Purpose |
|------|---------|
| `.cursor/rules/veyomint-agent-stack.mdc` | Precedence: this file and security win over minimal diffs |
| `.cursor/rules/ponytail.mdc` | Smallest complete change ([Ponytail](https://github.com/DietrichGebert/ponytail)) |
| `.cursor/rules/veyomint-*.mdc` | Next.js/Postgres + Veyomint anti-slop (mirrors `.agents/rules/`) |
| `.cursor/rules/unslop-ui-craft.mdc` | UI craft on `*.tsx` / `*.css` ([unslop](https://github.com/heydamir/unslop)) |

Skills: `.cursor/skills/unslop` → `vendor/unslop/skills/unslop`. Run `.agents/skills/anti-slop-review/SKILL.md` before sign-off.

## Documentation Index

- [README.md](./README.md) — Setup, environment, and project structure
- [docs/01-PRODUCT-AND-DOMAIN-SPEC.md](./docs/01-PRODUCT-AND-DOMAIN-SPEC.md) — Business positioning, sitemap, Academy flow, Admin scope
- [docs/02-SYSTEM-ARCHITECTURE.md](./docs/02-SYSTEM-ARCHITECTURE.md) — Full-stack Next.js + PostgreSQL architecture & state machines
- [docs/03-POSTGRES-SCHEMA.md](./docs/03-POSTGRES-SCHEMA.md) — Relational schema, indexes, constraints, and Prisma conventions
- [docs/04-API-AND-SECURITY-CONTRACTS.md](./docs/04-API-AND-SECURITY-CONTRACTS.md) — Route contracts, Zod schemas, webhook & OWASP controls
- [docs/05-CLEAN-SEED-DATA.md](./docs/05-CLEAN-SEED-DATA.md) — Audited canonical brand, product, project, and Academy seed data
- [docs/06-IMPLEMENTATION-PLAN.md](./docs/06-IMPLEMENTATION-PLAN.md) — Phased build roadmap and verification gates
- [docs/07-PRODUCT-DESIGN-AND-UI-SYSTEM.md](./docs/07-PRODUCT-DESIGN-AND-UI-SYSTEM.md) — Visual tokens, header/drawer UX, RSC/client boundaries, and UI state checklists
- [docs/19-TECHNOLOGY-LANDING-MASTER-PLAN.md](./docs/19-TECHNOLOGY-LANDING-MASTER-PLAN.md) — `/services/technology` CRO overhaul (IMP-019): scope, section order, assets
- [docs/20-TECHNOLOGY-LANDING-IMPLEMENTATION-PLAN.md](./docs/20-TECHNOLOGY-LANDING-IMPLEMENTATION-PLAN.md) — IMP-019 execution: Sprint 0, PR-A→D, AC, tests, rollout
- [docs/21-TECHNOLOGY-LANDING-VISUAL-PASS.md](./docs/21-TECHNOLOGY-LANDING-VISUAL-PASS.md) — IMP-019b hero/marquee refs; no product screenshots on landing
- [docs/29-PAYMENT-SYSTEM-DESIGN-AND-BUG-AUDIT.md](./docs/29-PAYMENT-SYSTEM-DESIGN-AND-BUG-AUDIT.md) — Razorpay PAY-001–009 audit & phased payment roadmap
- [docs/30-PAYMENT-LIVE-TEST-SCENARIOS.md](./docs/30-PAYMENT-LIVE-TEST-SCENARIOS.md) — Post-deploy live UPI / fail / refund QA (agent playbook)
