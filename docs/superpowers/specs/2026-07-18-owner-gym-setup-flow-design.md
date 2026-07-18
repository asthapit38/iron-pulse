# Owner Gym-Setup Flow — Design

Date: 2026-07-18
Status: Approved

## Context

Iron Pulse is single-tenant: one gym business, multiple branches, one owner (see
`docs/superpowers/specs` auth/RBAC history — not yet a file, tracked in project memory
`project_auth_rbac_architecture`). Today, first-run works like this:

1. `/setup` — a public form, self-locking once any `user` row with `role = "owner"`
   exists — creates the owner account directly via `db.insert` (no session).
2. The owner is sent to `/login` to sign in manually.
3. After login, they land on `/` — the default Next.js template page. There is no
   gym-level data anywhere in the schema; only `branches` (name/address/phone) exists,
   created later via an owner-only branches API.

We're changing this so that, right after creating the owner account, the owner sets up
their gym (business profile + first branch) before reaching the app.

## Data model

### New: `gymProfile` (singleton)

`db/schema/gym-profile.ts`:

```ts
gymProfile: {
  id: uuid, primary key, default random
  name: text, not null
  contactEmail: text, nullable
  contactPhone: text, nullable
  createdAt: timestamp, not null, default now
  updatedAt: timestamp, not null, default now, on update
}
```

There is at most one row, ever. Its existence is the "gym is set up" signal — same
self-lock pattern already used by `bootstrap-owner` (`SELECT ... WHERE role = 'owner'`).
No app-level uniqueness constraint beyond "check before insert, inside a transaction"
is needed, matching the existing bootstrap-owner precedent.

### Changed: `branches`

Add one nullable column:

```ts
openingHours: jsonb, nullable
```

Shape (not DB-enforced, validated by Zod at the API boundary):

```ts
{
  mon: { open: string; close: string; closed: boolean },
  tue: { ... }, wed: { ... }, thu: { ... }, fri: { ... }, sat: { ... }, sun: { ... }
}
```

`open`/`close` are `"HH:mm"` strings. `address` and `phone` remain nullable at the
schema level (unrelated future branch-CRUD flows may create branches without them);
the gym-setup Zod schema is what requires `address` for *this* flow specifically.

## Auth flow change

`bootstrapOwner()` (`lib/auth-service.ts`) currently does a raw `db.insert` into `user`
and `account` with a pre-hashed password, producing no session. Routing this through
better-auth's public sign-up API would trigger `sendOnSignUp` verification email and
leave the account unverified/unable to sign in, since `auth.ts` has
`requireEmailVerification: true` — not what we want for an owner we've already marked
`emailVerified: true`. Instead, `bootstrapOwner()` keeps its existing manual
`user`/`account` inserts (still setting `emailVerified: true`, no verification email),
and after the transaction commits, calls better-auth's `auth.api.signInEmail` with the
same credentials to mint a session and set the session cookie. The route handler
(`app/api/v1/auth/bootstrap-owner/route.ts`) forwards those `Set-Cookie` headers on its
response so the browser is authenticated immediately after submit.

`app/setup/page.tsx`'s `onSubmit` changes its redirect from `/login` to `/setup/gym`.

`/login` is untouched — it still exists for return visits and for staff/trainer/member.

## API

### `schemas/gym.ts` (new)

```ts
gymSetupSchema = z.object({
  name: <gym name, required, 1-200 chars>,
  contactEmail: <email, optional>,
  contactPhone: <string, optional, max 50>,
  branch: z.object({
    address: <string, required, 1-500 chars>,
    phone: <string, optional, max 50>,
    openingHours: <per-day object, optional>,
  }),
})
```

This is the single source of truth, imported by both the setup form and the API route,
per the project's existing schema-sharing convention.

### `app/api/v1/gym/route.ts` (new)

- `GET` — public. Returns `{ setupComplete: boolean }` by checking whether a
  `gymProfile` row exists. Mirrors `bootstrap-owner`'s `GET`.
- `POST` — owner-only (`getSessionUser` + `hasRole(["owner"])`, 401/403 as elsewhere).
  Validates body against `gymSetupSchema`. Inside `db.transaction`: re-checks no
  `gymProfile` row exists (409 `GymAlreadySetUpError` if one does, matching
  `OwnerAlreadyExistsError`'s shape), inserts the `gymProfile` row, inserts the first
  `branches` row from `branch.*`. Returns the created gym profile + branch, 201.

No changes to `app/api/v1/branches/route.ts` — it remains the general-purpose
owner-only branch CRUD entry point for branches created *after* the first one.

## Enforcement: `proxy.ts`

Next.js 16 renamed `middleware.ts` to `proxy.ts` (Node.js runtime by default, so
Drizzle/Postgres calls are available directly — no Edge-runtime workarounds needed).
New root-level `proxy.ts`:

- Skips: static assets/`_next`, `/api/*`, `/login`, `/signup`, `/setup` (bootstrap
  form itself), `/invite/*`.
- For all other paths: reads the session via `auth.api.getSession({ headers })`.
  - If the session user's role is `owner` and no `gymProfile` row exists yet →
    redirect to `/setup/gym` (unless already there).
  - If the session user's role is `owner`, a `gymProfile` row exists, and the request
    path is `/setup/gym` → redirect to `/` (setup already done, don't re-show it).
- Non-owner roles are not gated by this check — out of scope. In practice no
  staff/trainer/member accounts meaningfully exist before the owner finishes gym
  setup, since invites are owner-initiated.
- Known trade-off, accepted for this pass: this adds a DB round-trip to every
  non-exempt request. No caching layer (e.g. a session claim) is introduced now;
  revisit if it becomes a measured problem.

## UI

`app/setup/gym/page.tsx` — follows the exact structure of `app/setup/page.tsx`
(TanStack Form + `AuthCard` + shadcn `Field`/`FieldLabel`/`FieldError`), single page,
single submit:

- Gym name (required)
- Contact email (optional)
- Contact phone (optional)
- Branch address (required) — labeled "Location" in the UI
- Branch phone (optional)
- Opening hours: 7 rows (Mon–Sun), each with an open-time input, close-time input, and
  a "Closed" checkbox that disables the time inputs for that day. All optional —
  omitted/blank days are simply not included in the submitted `openingHours` object.

On success: `router.push("/")`.

No dashboard/home page is built as part of this feature — `/` stays the existing
placeholder page; that's separate, future work.

## Testing

Follows this repo's existing route-test convention (see
`bootstrap-owner/route.test.ts`, `branches/route.test.ts`). Implementation order:

1. `app/api/v1/gym/route.test.ts` — self-lock (second POST 409s), owner-only (401/403
   for anonymous/non-owner), successful transactional creation of both rows, `GET`
   reflects `setupComplete` correctly.
2. `schemas/gym.ts` validation (required vs. optional fields).
3. `lib/auth-service.ts` change — existing `bootstrapOwner` tests updated to assert a
   session is created; new/updated test coverage as needed.
4. `proxy.ts` behavior (redirect-to-gym-setup, redirect-away-once-done, exempt paths
   untouched) — via whatever proxy/middleware testing approach the codebase already
   uses, or integration-style tests if none exists yet (to be confirmed at planning
   time).
5. UI wiring last (`app/setup/gym/page.tsx`, `app/setup/page.tsx` redirect change).

## Out of scope

- Building a real owner dashboard/home page.
- Editing the gym profile or branch opening hours after initial setup (that's a
  future settings feature).
- Any gating/redirect logic for non-owner roles.
- Multi-branch UI beyond the one branch created during setup.
