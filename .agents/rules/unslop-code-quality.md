---
description: Anti-slop engineering and UI quality standards for Veyomint production code
---

# Unslop & Production Code Quality Rules

These rules eliminate AI slop, dead code, visual clutter, and fragile patterns across the Veyomint codebase.

## 1. Code Structure & Cleanliness
- **Single source of truth:** Never duplicate validation, formatting, auth guards, or DB queries across routes. Extract shared domain helpers.
- **Small, single-purpose modules:** Keep route handlers and React components concise. Separate UI presentation, form validation, domain services, and Prisma repository queries.
- **No silent failures:** Never write empty `catch {}` blocks or swallow errors. Return structured error responses with safe user-facing messages and server-side structured logs.
- **Strict TypeScript:** Zero `any`, zero `@ts-ignore`, zero unsafe type assertions without Zod parsing at external boundaries.

## 2. Anti-Slop Data & Copy Rules
- **Zero fabricated proof:** Do not invent customer counts, revenue stats, fake reviews, fake team bios, or placeholder "Lorem ipsum" copy.
- **Accurate brand identity:** Use **Veyomint** (`veyomint.com`) consistently. Only reference `gprstech` where genuinely required (e.g., existing published Google Play package IDs like `com.gprstech.kagazgo` or verified legacy social handles).
- **No bloated copy:** Keep headlines crisp, scannable, and conversion-focused. Every section must have a clear user purpose.

## 3. UI & Design Discipline
- **Consistent token system:** Use semantic CSS variables / Tailwind theme tokens (`bg-surface`, `text-primary`, `accent-tech`, `accent-creative`) — never scatter arbitrary hex colors across components.
- **Accessible by default:** Semantic HTML landmarks, keyboard-navigable menus and dialogs, visible focus rings, `4.5:1` minimum contrast, and `prefers-reduced-motion` support.
- **Complete UI states:** Every data-driven view must handle loading skeletons, empty states, validation errors, and server errors cleanly.
- **Zero horizontal overflow:** Verify layouts at `360px`, `768px`, and `1440px` viewports.
