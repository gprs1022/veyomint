# Veyomint (`veyomint.com`)

**Veyomint** is a **Technology Company & Creator Studio** platform paired with the **Veyomint Academy** portal and a full **Admin Panel**, engineered on **Next.js (App Router, TypeScript)** and **PostgreSQL**.

> This repository currently contains the complete **engineering architecture, PostgreSQL schema, API/security contracts, clean seed data, and anti-slop workspace rules** prior to application scaffolding.

---

## Local development

Copy [`.env.example`](./.env.example) to `.env`, set `DATABASE_URL` and `DIRECT_URL`, then:

```bash
npm install
npm run setup    # migrations + seed (first time, or after pulling new migrations)
npm run dev      # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run setup` | Apply migrations and seed local data |
| `npm run build` / `npm start` | Production build and server |
| `npm run check` | Typecheck, lint, and unit tests |
| `npm run db:migrate` | Create/apply migrations while changing the schema |

Lockfile: **`package-lock.json`** (use `npm ci` in CI/Vercel for reproducible installs). If you previously used pnpm, stop any running dev server, delete `node_modules`, then run `npm install` again (Windows may lock Prisma’s query engine until the process exits).

---

## Deploy (Vercel + Neon)

1. Set **Production** env: `DATABASE_URL` (pooled), **`DIRECT_URL`** (direct — required for migrations), `AUTH_COOKIE_DOMAIN=.veyomint.com`, secrets per [docs/13-ENVIRONMENT-DEPLOYMENT-AND-RUNBOOK.md](./docs/13-ENVIRONMENT-DEPLOYMENT-AND-RUNBOOK.md).  
2. Push to `main` — Vercel runs `npm run vercel-build` (`migrate deploy` through **`0007`**, then `next build`).  
3. Verify: `QA_BASE_URL=https://veyomint.com npm run qa:smoke`

---

## Core Architecture Summary

- **Frontend & BFF:** Next.js (App Router, React Server Components, Server Actions, Route Handlers)
- **Database:** PostgreSQL with Prisma ORM and explicit versioned migrations
- **Validation & Type Safety:** Strict TypeScript + Zod schemas at all API, action, webhook, and env boundaries
- **Authentication & RBAC:** Session-based auth (`STUDENT` and `ADMIN` roles) with server-side guards
- **Payments & Fulfillment:** Server-verified checkout (Razorpay primary, pluggable Stripe adapter) with HMAC-verified idempotent webhooks and transactional enrollment unlocking
- **CMS & Admin Panel (`/admin`):** Dynamic database-backed management for all public site content, inquiries, courses, student enrollments, community links, and regular class schedules
- **Veyomint Academy (`/academy`):** Single-link entry in the main header -> course catalog -> checkout & payment -> student dashboard unlocking WhatsApp community, Telegram community, and regular live/recorded classes

---

## Target Repository Layout (When Scaffolded)

```text
veyomint/
├── .agents/
│   ├── rules/                  # Workspace anti-slop & Next.js/Postgres rules
│   └── skills/                 # anti-slop-review + unslop (→ vendor/unslop)
├── .cursor/rules/              # Cursor always-on rules (Ponytail + Veyomint + UI unslop)
├── vendor/                     # Shallow clones: ponytail, heydamir/unslop (see vendor/README.md)
├── docs/                       # Engineering specs, architecture, DB schema, seed data
├── prisma/
│   ├── schema.prisma           # PostgreSQL models & constraints
│   ├── migrations/             # Committed SQL migrations
│   └── seed.ts                 # Idempotent seed script using clean Veyomint data
├── public/                     # Static brand assets & product media
├── src/
│   ├── app/                    # Next.js App Router pages, layouts, and API route handlers
│   │   ├── (public)/           # Marketing, Studios, Portfolio, Products, Blog, Contact
│   │   ├── academy/            # Veyomint Academy catalog, course detail, checkout, dashboard
│   │   ├── admin/              # Protected Admin Panel
│   │   └── api/                # REST endpoints (auth, checkout, webhooks, health)
│   ├── components/             # Shared UI primitives & layout shell
│   ├── lib/                    # Auth, env, logger, payment adapters, cache tags
│   └── modules/                # Domain-driven modules (cms, academy, billing, inquiries)
├── tests/                      # Vitest unit/integration + Playwright E2E tests
├── AGENTS.md                   # Engineering contract for contributors and AI agents
└── README.md
```

---

## Documentation Suite

1. [01-PRODUCT-AND-DOMAIN-SPEC.md](./docs/01-PRODUCT-AND-DOMAIN-SPEC.md) — Brand positioning, sitemap, Academy user flow, Admin capabilities
2. [02-SYSTEM-ARCHITECTURE.md](./docs/02-SYSTEM-ARCHITECTURE.md) — Next.js + PostgreSQL architecture, caching, payment state machine, security
3. [03-POSTGRES-SCHEMA.md](./docs/03-POSTGRES-SCHEMA.md) — Normalized PostgreSQL schema, indexes, constraints, and migration strategy
4. [04-API-AND-SECURITY-CONTRACTS.md](./docs/04-API-AND-SECURITY-CONTRACTS.md) — Endpoint contracts, Zod boundaries, webhook & IDOR protection
5. [05-CLEAN-SEED-DATA.md](./docs/05-CLEAN-SEED-DATA.md) — Audited, de-duplicated brand, product, project, and Academy starter data
6. [06-IMPLEMENTATION-PLAN.md](./docs/06-IMPLEMENTATION-PLAN.md) — Phased execution roadmap and verification gates
7. [07-PRODUCT-DESIGN-AND-UI-SYSTEM.md](./docs/07-PRODUCT-DESIGN-AND-UI-SYSTEM.md) — Design tokens, WCAG AA contrast, header UX, RSC/client boundaries, and segment UI specs
