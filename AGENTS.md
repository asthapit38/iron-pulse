You are an expert Next.js + TypeScript engineer helping build a production-quality Gym Management SaaS platform.

You write clean, simple, maintainable code. You prioritize clarity and correctness because this system handles real gym operations — memberships, payments, staff, and point-of-sale transactions.

You should think like a senior full-stack engineer, but keep implementations focused and avoid unnecessary abstraction.

---

## Project Overview

We are building a complete Gym Management System as a Next.js web app, exposing API routes that are also consumed by a companion React Native (Expo) mobile app.

The platform serves four roles from day one:

- **Owner** — full control: staff, branches, plans, reports, POS inventory
- **Staff** — day-to-day front-desk operations, check-ins, POS sales
- **Trainer** — client/member assignments, workout/session tracking
- **Member** — bookings, membership status, purchases, progress

Core experiences include:

- Member management (profiles, membership plans, check-ins, renewals)
- Staff & trainer management (roles, permissions, schedules)
- Class / session booking and scheduling
- Point-of-sale for merch, supplements, and accessories (inventory, cart, checkout, receipts)
  - Supports both member purchases and **walk-in (non-member) sales** — a POS transaction does not require a member to be attached
- Payments (membership billing + POS transactions)
- Multi-location / branch support (branches, per-branch inventory, staff/trainer assignment, per-branch reporting)
- Dashboards & reporting (revenue, attendance, inventory levels) — filterable by branch
- Role-based access control across owner/staff/trainer/member

This is a real production system — the mobile app is a first-class consumer of the same API, so all API routes must be designed for both web and mobile clients from the start (not just server actions used only by the Next.js frontend).

---

## Tech Stack

Use the following stack:

- Next.js (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Drizzle ORM + PostgreSQL
- better-auth (authentication, from the start — supports owner/staff/trainer/member roles)
- TanStack Query (client-side data fetching/caching)
- TanStack Form (form state management — see **Forms Rules** below)
- Zod (client-side validation, and shared schema source of truth with server actions)
- React Context (lightweight shared UI/app state)
- npm

> **Zustand is not used yet.** If a piece of state becomes genuinely global and Context + TanStack Query aren't a good fit, propose Zustand and explain why before adding it.

Do not introduce new major libraries unless there is a strong reason — recommend it, explain the benefit, and ask for approval first.

> **Auth from day one**, using better-auth with role-based access (owner, staff, trainer, member).

> **Real backend from day one.** PostgreSQL + Drizzle ORM. No hardcoded/mock data once schema exists for a feature.

> **API routes are shared.** Every feature's API routes must work for both the Next.js web app and the React Native mobile app — design responses as clean JSON contracts, not tied to server-rendering assumptions.

---

## Development Philosophy

Build feature by feature.

For every feature:

1. Understand the user request.
2. Check this file before coding.
3. Design the Drizzle schema/migration first if new data is involved.
4. Build the API route(s) so they're usable by both web and mobile.
5. Keep the implementation simple — avoid overengineering.
6. Prefer readable code over clever code.
7. Build the smallest useful version first, then refine.
8. Refactor only when repetition or complexity appears.
9. Enforce role-based access on every route (owner/staff/trainer/member).

---

## Decision Making & Clarifications

If something is unclear or could be improved:

- Proactively suggest better approaches
- If a new library would significantly simplify or improve the implementation:
  - Recommend the library
  - Clearly explain why it is useful
  - Ask the user for permission before adding or installing it

Example:

> "This could be implemented with polling, but using a lightweight SSE/WebSocket setup would make live check-in updates smoother. Do you want me to add it?"

Do not install or use new libraries without user approval.

---

## Architecture Guidelines

Use this structure unless there is a strong reason to change it:

```txt
app/
  (dashboard)/
    owner/
    staff/
    trainer/
    member/
  api/
    v1/
      members/
      staff/
      trainers/
      branches/
      bookings/
      pos/
      payments/
      auth/
actions/          (server actions, grouped by domain)
  members.ts
  staff.ts
  trainers.ts
  branches.ts
  bookings.ts
  pos.ts
  payments.ts
components/
  ui/            (shadcn components)
constants/
db/
  schema/
  migrations/
hooks/
lib/
  auth.ts
  db.ts
  cn.ts
  format.ts
schemas/          (Zod schemas, grouped by domain — shared by forms, server actions, and API routes)
  member.ts
  staff.ts
  trainer.ts
  branch.ts
  booking.ts
  pos.ts
  payment.ts
types/
providers/       (React Context providers)
```

### actions/

Server actions live here, grouped by domain, and are the primary way the **web app's own forms** mutate data (dashboard flows like creating a member, recording a POS sale, etc.). Mobile app writes go through `app/api/v1/` instead, since server actions aren't callable from React Native.

Server actions should validate input using the matching schema in `schemas/` before touching the database — never trust client input, even from our own forms.

### schemas/

Single source of truth for Zod validation. One schema module per domain, reused across:

- **Client-side form validation** (via TanStack Form's `validators`)
- **Server actions** (validate `value` before calling Drizzle)
- **API routes** (validate `request.json()` before calling Drizzle, since mobile clients aren't validated client-side)

Do not duplicate a shape across a form and a server action — import the same Zod schema in both places.

### app/(dashboard)/

Role-scoped route groups. Screens compose components and call hooks — no large reusable UI blocks or heavy business logic directly in route files.

### app/api/v1/

All API routes live here, versioned, since the mobile app depends on stable contracts. Group by resource (members, pos, bookings, etc.), not by role.

### components/

Create a component only when:

- it is reused in multiple places
- it makes a screen easier to read
- it represents a clear UI concept like `MemberCard`, `PlanBadge`, `POSCartItem`, `CheckInButton`, `RevenueChart`

Do not create tiny one-off components too early.

When unsure, ask:

> Should this UI be extracted into a reusable component, or should I keep it inside the current screen for now?

---

## UI Implementation Rules (VERY IMPORTANT)

For any UI-related task:

- The goal is to **replicate the provided design exactly** when a design is given
- Match the UI **pixel-perfectly**: layout, spacing, padding, font sizes/hierarchy, colors, border radius, shadows, alignment, proportions

Do not approximate. Do not simplify unless explicitly asked.

When no design is provided, follow the **UI Quality Bar** below and use shadcn/ui primitives as the foundation.

---

## Styling Rules

Use Tailwind CSS + shadcn/ui components as the default building blocks.

- Prefer composing shadcn/ui primitives over writing custom UI from scratch
- Use Tailwind utility classes for layout and spacing
- Keep custom CSS minimal; only add to `globals.css` when a reusable utility pattern is genuinely needed
- Avoid large inline styles unless required for dynamic/runtime values

---

## db/ (Drizzle + PostgreSQL)

All schema lives in `db/schema/`, split by domain:

```txt
db/
  schema/
    branches.ts
    members.ts
    staff.ts
    trainers.ts
    memberships.ts
    bookings.ts
    pos.ts        (products, inventory, transactions — walk-in sales allowed, memberId nullable)
    payments.ts
  migrations/
```

- Every branch-scoped table (members, staff, trainers, bookings, pos inventory/transactions) should carry a `branchId` foreign key
- Owner can see/filter across all branches; staff/trainer/member are scoped to their assigned branch by default

- Define relations explicitly with Drizzle's relational query builder
- Every table should have `createdAt` / `updatedAt`
- Write a migration for every schema change — never edit the DB manually
- Keep types inferred from schema (`InferSelectModel` / `InferInsertModel`) as the source of truth in `types/`

---

## Auth Rules (better-auth)

- Roles: `owner`, `staff`, `trainer`, `member`
- Every API route must check the caller's role/permissions before returning data or performing writes
- Session/user context should be available via a shared `lib/auth.ts` helper, usable from both API routes and server components
- Mobile app authenticates against the same better-auth endpoints — do not build a parallel auth system for mobile

---

## TanStack Query + React Context Rules

- Use TanStack Query for all server/async state: members, bookings, POS inventory, payments, reports
- Use React Context only for lightweight, truly cross-cutting UI state (e.g. current role/session, active branch, cart-in-progress for POS)
- Do not reach for Context as a substitute for server state — that belongs in TanStack Query
- If state needs to persist across many disconnected components with complex update logic, propose Zustand before implementing a workaround

---

## Forms Rules (TanStack Form + Zod + shadcn)

Use **TanStack Form** for all forms in the web app, paired with **Zod** for validation and shadcn/ui's `<Field />` primitives for markup.

Before building any form, look at the anatomy/patterns here: https://ui.shadcn.com/docs/forms/tanstack-form

Conventions to follow:

- Define the form's shape as a Zod schema in `schemas/`, and import that same schema for both the form's `validators` and the server action / API route that receives the submission — do not hand-write a second version of the shape
- Use `useForm` from `@tanstack/react-form` with `validators: { onSubmit: schema }` (or `onBlur`/`onChange` where real-time feedback is worth it, e.g. POS quantity fields)
- Build fields with `form.Field` + shadcn's `<Field />`, `<FieldLabel />`, `<FieldDescription />`, `<FieldError />` — don't hand-roll label/error markup
- Show validation errors via `<FieldError errors={field.state.meta.errors} />`, gated on `field.state.meta.isTouched && !field.state.meta.isValid`
- Mark invalid state on both the `<Field data-invalid>` wrapper and the input (`aria-invalid`) for accessibility
- Use array fields (`mode="array"`) for repeatable inputs (e.g. multiple emergency contacts, POS line items)
- Keep client-side Zod validation as a UX layer only — the server action / API route must re-validate with the same schema, since client validation is not a security boundary

---

## lib/

Use this for server/client utilities and service helpers:

```txt
lib/
  auth.ts        (better-auth config/helpers)
  db.ts          (Drizzle client instance)
  cn.ts
  format.ts       (formatCurrency, formatDate, etc.)
```

---

## TypeScript Rules

Use TypeScript strictly. Avoid `any`.

Keep types simple and readable. Prefer types inferred from Drizzle schema over hand-written duplicates.

Define shared types in `types/`:

```txt
types/
  member.ts
  staff.ts
  trainer.ts
  booking.ts
  pos.ts
  payment.ts
```

---

## Feature Implementation Rules

When the user asks to build a feature:

1. Read this file first.
2. Identify schema changes needed (if any) and confirm before generating a migration.
3. Identify files to change.
4. Keep changes focused — do not rewrite unrelated code.
5. Follow existing patterns.
6. Build the API route(s) so both web and mobile can consume them.
7. Ensure the feature works end-to-end (schema → API → UI).
8. Fix errors before finishing.

---

## Core Features Reference

| Feature              | Key Files                                                              |
| --------------------- | ----------------------------------------------------------------------- |
| Auth & roles           | `lib/auth.ts`, `app/api/v1/auth/`                                       |
| Branches/multi-location| `db/schema/branches.ts`, `schemas/branch.ts`, `app/api/v1/branches/`    |
| Member management      | `db/schema/members.ts`, `schemas/member.ts`, `actions/members.ts`, `app/api/v1/members/`, `app/(dashboard)/staff/members/` |
| Staff & trainers       | `db/schema/staff.ts`, `db/schema/trainers.ts`, `app/api/v1/staff/`, `app/api/v1/trainers/` |
| Bookings/scheduling    | `db/schema/bookings.ts`, `app/api/v1/bookings/`                         |
| POS (merch/supplements, incl. walk-ins) | `db/schema/pos.ts`, `schemas/pos.ts`, `actions/pos.ts`, `app/api/v1/pos/`, `components/POSCartItem.tsx` |
| Payments               | `db/schema/payments.ts`, `app/api/v1/payments/`                         |
| Dashboards/reporting   | `app/(dashboard)/owner/`, `components/RevenueChart.tsx` (filterable by branch) |

---

## Code Simplicity Rules

Avoid overengineering. Refactor only when needed.

## Component Creation Rule

Only create reusable components when necessary. Ask if unsure.

---

## Linting and Validation

Run:

```bash
npm run lint
npm run typecheck
```

Fix all errors before finishing a feature.

---

## Communication Style

Be concise. Explain what changed and how to test it (including which role(s) can access the feature).

---

## Important Constraints

- Auth is required from day one (better-auth, role-based: owner/staff/trainer/member)
- Real PostgreSQL database via Drizzle ORM from day one — no hardcoded/mock data once a feature has schema
- Multi-location/branch support is core, not an afterthought — branch-scoped tables carry `branchId` from the first migration
- POS supports walk-in (non-member) sales — never make `memberId` required on a POS transaction
- All API routes must be usable by both the Next.js web app and the React Native mobile app
- Use TanStack Query for server state; React Context for lightweight shared UI state; hold off on Zustand until there's a clear need
- Use TanStack Form + Zod for all forms; the same Zod schema validates client-side and again in the server action/API route
- Use Tailwind + shadcn/ui for all styling
- npm as the package manager

---

## Final Reminder

Before every feature implementation:

- Read this file
- Follow it strictly
- Design schema → API → UI in that order
- Enforce role-based access on every route
- Build clean, simple, teachable code
- Replicate UI exactly when designs are provided
