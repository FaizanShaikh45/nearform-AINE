---
title: Todo App — Architecture Decision Document
status: final
created: 2026-05-20
updated: 2026-05-20
author: Winston (System Architect, 🏗️)
inputs:
  - docs/planning-artifacts/briefs/brief-todo-app-2026-05-20/brief.md
  - docs/planning-artifacts/prds/prd-todo-app-2026-05-20/prd.md
mode: fast-path
---

# Architecture Decision Document: Todo App

Posture: boring technology, developer productivity as architecture, every
choice tied back to a PRD requirement. Where there are trade-offs I lay them
out rather than asserting verdicts.

## 1. Architectural Style

A single Next.js 15 (App Router) application serving both the UI (React 19
Server + Client Components) and the API (Route Handlers under `app/api/*`),
backed by Prisma against SQLite. Deployed as a single Docker container with
a sidecar-less compose file (SQLite is a file, not a server, so no DB
container).

**Why this style.**
- The PRD has *one* user, *one* surface, *four* endpoints. Splitting frontend
  and backend into separate processes would buy us isolation we do not need
  and cost us two Dockerfiles, two test harnesses, and a CORS configuration.
- Next.js Route Handlers give us a typed, well-tested HTTP layer for free.
  Express buys us nothing here.
- One process means one health check, one log stream, one container, one
  graceful shutdown story.

**What we give up.**
- Cannot scale frontend and backend independently. (Not in scope — single
  user, single instance.)
- Cannot reuse the backend with a non-Next.js frontend without refactoring
  the Route Handlers. (Acceptable — there is no second client.)

## 2. High-Level Component Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      Browser (Alex)                              │
│                                                                  │
│   ┌──────────────────────────────────────────────────────┐      │
│   │ React 19 Client Components                            │      │
│   │  - TodoListView (list + states)                       │      │
│   │  - TodoInput (create)                                 │      │
│   │  - TodoItem (toggle/delete)                           │      │
│   │  - useOptimistic for optimistic UI                    │      │
│   └────────────────────────┬─────────────────────────────┘      │
│                            │                                     │
│                            │ fetch (JSON over HTTP)              │
└────────────────────────────┼─────────────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────────────┐
│              Next.js 15 server (single Node process)              │
│                                                                   │
│   ┌─────────────────────────────────────────────────────────┐    │
│   │  App Router                                              │    │
│   │   ├── app/page.tsx        — Server Component, initial   │    │
│   │   │                          List render                 │    │
│   │   └── app/api/                                           │    │
│   │       ├── todos/route.ts        GET (list), POST (create)│    │
│   │       ├── todos/[id]/route.ts   PATCH, DELETE            │    │
│   │       └── health/route.ts       GET (healthcheck)        │    │
│   └─────────────────────────┬───────────────────────────────┘    │
│                             │                                     │
│   ┌─────────────────────────▼───────────────────────────────┐    │
│   │  src/lib/                                                │    │
│   │   ├── db.ts          — Prisma client singleton           │    │
│   │   ├── todos.ts       — repository (pure DB ops)          │    │
│   │   ├── validators.ts  — Zod schemas (in/out)              │    │
│   │   └── errors.ts      — typed error + HTTP mapping        │    │
│   └─────────────────────────┬───────────────────────────────┘    │
│                             │                                     │
│   ┌─────────────────────────▼───────────────────────────────┐    │
│   │  Prisma ORM                                              │    │
│   └─────────────────────────┬───────────────────────────────┘    │
└─────────────────────────────┼─────────────────────────────────────┘
                              │ file I/O
                              ▼
                  ┌────────────────────────┐
                  │  SQLite file            │
                  │  /data/todo.db          │
                  │  (Docker named volume)  │
                  └────────────────────────┘
```

## 3. Source Tree

```
SDD/
├── web/                                # The Next.js app (the only application)
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx               # Server Component, initial fetch
│   │   │   ├── globals.css
│   │   │   ├── api/
│   │   │   │   ├── health/route.ts
│   │   │   │   └── todos/
│   │   │   │       ├── route.ts        # GET (list), POST (create)
│   │   │   │       └── [id]/route.ts   # PATCH, DELETE
│   │   │   └── components/
│   │   │       ├── todo-list-view.tsx
│   │   │       ├── todo-input.tsx
│   │   │       ├── todo-item.tsx
│   │   │       ├── empty-state.tsx
│   │   │       ├── loading-state.tsx
│   │   │       └── error-state.tsx
│   │   └── lib/
│   │       ├── db.ts
│   │       ├── todos.ts
│   │       ├── validators.ts
│   │       ├── errors.ts
│   │       └── types.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── tests/
│   │   ├── unit/                      # Vitest — pure functions
│   │   │   ├── validators.test.ts
│   │   │   └── todos-repo.test.ts
│   │   ├── integration/               # Vitest — API routes via fetch / next-test-api
│   │   │   ├── todos.api.test.ts
│   │   │   └── health.api.test.ts
│   │   ├── components/                # Vitest + React Testing Library
│   │   │   ├── todo-item.test.tsx
│   │   │   ├── todo-input.test.tsx
│   │   │   └── todo-list-view.test.tsx
│   │   └── e2e/                       # Playwright
│   │       ├── create-todo.spec.ts
│   │       ├── complete-todo.spec.ts
│   │       ├── delete-todo.spec.ts
│   │       ├── empty-state.spec.ts
│   │       ├── persistence.spec.ts
│   │       └── accessibility.spec.ts  # axe-core
│   ├── playwright.config.ts
│   ├── vitest.config.ts
│   ├── package.json
│   ├── Dockerfile                     # multi-stage, non-root
│   └── .dockerignore
├── docker-compose.yml                 # root, orchestrates web + volume
├── docs/                              # this BMAD output tree
└── README.md
```

## 4. Decision: Storage — SQLite via Prisma

**Decision.** SQLite, file-based, accessed through Prisma.

**Alternatives considered.**

| Option           | Pros                                            | Cons                                                | Verdict |
|------------------|-------------------------------------------------|-----------------------------------------------------|---------|
| **SQLite + Prisma** | Zero-config, no second container, durable file, transactional, Prisma type-safety | Single-writer (fine for single-user app)            | **Chosen** |
| Postgres + Prisma   | Production-grade, concurrent writes              | Second container, more complex compose, no benefit at this scale | Rejected |
| JSON file           | Trivially simple                                 | No transactions, no migration story, fragile under concurrent requests | Rejected |
| LocalStorage only   | No backend at all                                | Violates PRD §4.5 (persistence across container restart, backend as source of truth) | Rejected |

**Why this earns its place.** The PRD demands persistence and a healthchecked
backend. SQLite delivers both with one file, zero process supervision, and
Prisma's migration tooling. The trade-off (single writer) does not bite because
the application is single-user. If v2 introduces accounts, swapping the
`DATABASE_URL` to Postgres is a 2-line change — Prisma's abstraction earns its
keep here.

## 5. Decision: Optimistic UI Strategy

**Decision.** Hand-rolled with React 19's `useOptimistic` hook + Server Actions
where ergonomic, plain `fetch` where the action needs to be testable
end-to-end via Playwright network interception.

**Alternatives considered.**

| Option                 | Pros                                            | Cons                                              | Verdict |
|------------------------|-------------------------------------------------|---------------------------------------------------|---------|
| **useOptimistic + fetch** | Native React, no new dependency, easy to reason about | Each mutation has a small amount of boilerplate    | **Chosen** |
| TanStack Query         | Mature optimistic update primitives             | Net-new dependency for 3 mutations; client-only library, mixes uneasily with Server Components | Rejected |
| SWR                    | Similar to TanStack Query, lighter              | Same trade-off                                     | Rejected |
| No optimistic updates  | Simplest                                        | Violates PRD FR-4, FR-6, FR-7 ("Optimistic Update") | Rejected |

**Why this earns its place.** Three mutations do not justify a query-cache
library. `useOptimistic` is a one-import, six-line pattern per mutation.

## 6. Decision: Validation Strategy

**Decision.** Zod schemas defined once in `src/lib/validators.ts`, shared
between Route Handlers (server-side, authoritative) and form inputs
(client-side, for UX). Same schema means same error messages and zero drift.

**Schemas (final).**

```ts
// src/lib/validators.ts
import { z } from "zod";

export const TodoTitleSchema = z
  .string()
  .trim()
  .min(1, "Title is required")
  .max(200, "Title must be 200 characters or fewer");

export const CreateTodoSchema = z.object({ title: TodoTitleSchema });

export const UpdateTodoSchema = z
  .object({
    title: TodoTitleSchema.optional(),
    completed: z.boolean().optional(),
  })
  .refine((v) => v.title !== undefined || v.completed !== undefined, {
    message: "At least one field must be provided",
  });

export const TodoIdSchema = z.string().cuid();
```

**Server-side enforcement.** Route Handlers call `.safeParse()` on the request
body; on failure they return HTTP 400 with the structured error from §7.

## 7. Decision: Error Model

**Decision.** Every error response shares this shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR" | "NOT_FOUND" | "INTERNAL_ERROR" | "DB_UNAVAILABLE",
    "message": "Human-readable message",
    "details": [{ "path": "title", "message": "Title is required" }]
  }
}
```

**HTTP mapping.**

| Code              | HTTP | When                                            |
|-------------------|------|-------------------------------------------------|
| `VALIDATION_ERROR`| 400  | Zod parse failure                                |
| `NOT_FOUND`       | 404  | `PATCH` or `DELETE` on a non-existent id         |
| `DB_UNAVAILABLE`  | 503  | Prisma cannot reach the DB (health check + read/write paths) |
| `INTERNAL_ERROR`  | 500  | Caught exception not classified above            |

**Implementation.** A central `toHttpError(err)` in `src/lib/errors.ts` maps a
typed error to a `NextResponse.json(body, { status })`. Route Handlers do
*not* hand-craft error responses inline.

## 8. Decision: Containerization

**Decision.**
- A single multi-stage `Dockerfile` at `web/Dockerfile`:
  1. `deps` — install npm dependencies (only `package*.json`).
  2. `build` — copy source, run `prisma generate` + `next build`.
  3. `runner` — copy the standalone Next.js output + Prisma client + the
     `prisma/` directory, run as non-root `node` user (UID 1000).
- A `docker-compose.yml` at workspace root:
  - One service `web`, built from `./web`.
  - One named volume `todo-data` mounted at `/data`.
  - `DATABASE_URL=file:/data/todo.db`.
  - `healthcheck` curls `/api/health` every 10s with a 3s timeout.
  - Compose profiles: default (dev) and `test` (overrides command to run
    `vitest run` and `playwright test` against an ephemeral DB).
- Image runs Next.js in `output: 'standalone'` mode for a small final
  image (~150MB).

**Why named volume vs bind mount.** A named volume is portable across hosts
and survives `docker compose down` without depending on host filesystem
permissions. The brief assumed bind-mount; the architect overrides — Faizan,
flagging in the decision log.

## 9. Decision: Testing Strategy (informs Story AC and Test Strategy)

**Test pyramid.**

| Layer       | Tool                                | What it covers                                          | Target |
|-------------|-------------------------------------|---------------------------------------------------------|--------|
| Unit        | Vitest                              | Validators (Zod schemas), repository functions (with in-memory DB), error mapping | ≥80% |
| Component   | Vitest + React Testing Library      | Each Client Component renders all states (loading / empty / error / populated), keyboard interactions, ARIA  | ≥70% |
| Integration | Vitest + supertest-like via `next-test-api-route-handler` or `fetch` against `next dev` server | Each API route under all happy + error paths, against a real SQLite test DB | ≥80% |
| E2E         | Playwright                          | UJ-1…UJ-5, accessibility axe scan                       | ≥5 specs, all pass |

**Coverage.** Combined ≥70% per PRD SM-3 (excluding generated Prisma client
and `.next/` output).

**Test data isolation.** Each test file uses a per-file SQLite database
(`file:./test-todo-<random>.db`) that is created in `beforeAll` and dropped
in `afterAll`, ensuring no cross-test contamination.

## 10. Decision: Accessibility Baseline

**Decision.** Every Client Component meets these floor requirements:
- Semantic HTML elements over `div` + `role` where possible (`<ul>`, `<li>`,
  `<button>`, `<form>`, `<input type="checkbox">`).
- Visible focus ring on every interactive element (Tailwind `focus-visible:`
  utilities, no `outline: none` without replacement).
- Completion state communicated via `aria-checked` on the checkbox, not
  by color alone. Strikethrough is a secondary signal.
- Delete buttons have `aria-label="Delete <title>"`.
- Empty state announced via `role="status"` so screen readers pick it up
  after the loading state resolves.
- All state transitions (loading→populated, populated→empty) keep keyboard
  focus on a sensible element.

**Audit.** `@axe-core/playwright` runs against `/` in three states (empty,
populated, error) inside `tests/e2e/accessibility.spec.ts`. Zero critical
violations is the gate.

## 11. Decision: Security Baseline

**Decision.** v1 has no authentication so the threat surface is small, but
every input crossing a trust boundary is treated as hostile:

- **SQL injection.** Mitigated by Prisma's prepared statements (no raw SQL
  is used).
- **XSS.** React escapes all user-rendered strings by default. We never use
  `dangerouslySetInnerHTML` on user input.
- **CSRF.** Mutations require an `Origin`/`Referer` check against the
  configured `APP_URL` on the API routes — even though there are no
  credentials, a CSRF protection prevents drive-by mutation if the app
  becomes credentialed in v2.
- **Body size limits.** Next.js Route Handlers enforce a default body limit;
  we explicitly cap to 10KB.
- **Container surface.** Non-root user, minimal final image (alpine-node
  + standalone bundle), no shells in the runtime layer, env-driven config
  only (no secrets baked in).
- **Logging.** Structured logs (level + message + minimal context). User
  titles are not logged at info level to avoid sensitive-data leakage.
- **Headers.** Next.js sets sensible defaults; we add `X-Content-Type-Options:
  nosniff`, `Referrer-Policy: same-origin`, `Strict-Transport-Security` (in
  prod profile).

A full review is written up at `docs/qa/security-review.md` at the end of
implementation.

## 12. Mapping: Architecture → PRD Requirements

| PRD requirement | Architecture artifact                                  |
|-----------------|--------------------------------------------------------|
| FR-1 list load  | `app/api/todos/route.ts:GET`, `TodoListView` SSR boundary |
| FR-2 empty state| `EmptyState` component, `role="status"` per §10        |
| FR-3 visual distinction | `TodoItem` component, ARIA per §10               |
| FR-4 create     | `app/api/todos/route.ts:POST`, `useOptimistic` per §5  |
| FR-5 reject invalid | Zod schemas §6, both client + server             |
| FR-6 toggle     | `app/api/todos/[id]/route.ts:PATCH`, `useOptimistic`   |
| FR-7 delete     | `app/api/todos/[id]/route.ts:DELETE`, `useOptimistic`  |
| FR-8 persistence| Prisma + SQLite + named volume per §4, §8              |
| FR-9 health     | `app/api/health/route.ts`, DB round-trip per FR-9 spec |
| SM-1 E2E coverage | Playwright specs per §9                              |
| SM-2 compose-up | `docker-compose.yml` per §8                            |
| SM-3 70% coverage | Vitest + coverage per §9                             |
| SM-4 a11y       | axe-core spec per §10                                  |
| SM-5 security   | `docs/qa/security-review.md` per §11                   |

Every PRD requirement maps to at least one architectural artifact, and every
architectural artifact serves at least one PRD requirement.

## 13. Open Items

- Whether to run a separate `next dev` for integration tests vs in-process
  via `next-test-api-route-handler`. Decision deferred to story 1.2 (test
  scaffolding). Either is acceptable; the story will pick based on
  ergonomics during implementation.
