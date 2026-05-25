---
title: Todo App
status: final
created: 2026-05-20
updated: 2026-05-20
author: John (Product Manager, 📋)
predecessor: docs/planning-artifacts/briefs/brief-todo-app-2026-05-20/brief.md
mode: fast-path
---

# PRD: Todo App

## 0. Document Purpose

This PRD is the authoring contract for the Todo App v1. It is consumed by
**Winston (Architect)** to produce the architecture decision document, by the
epic-and-stories workflow to produce the implementation backlog, and by
**Amelia (Senior Software Engineer)** when implementing each story. It builds
on `brief.md` (executive narrative) — this document carries the testable
detail. Vocabulary is locked in `§3 Glossary`; downstream artifacts use those
terms exactly.

## 1. Vision

A single user opens the Todo App and can manage their personal task list with
zero ceremony — no login, no onboarding, no configuration. They add a Todo by
typing and pressing Enter, complete a Todo with a single click, delete a Todo
with a single click. The list survives refreshes. Empty, loading, and error
states are designed first-class, not bolted on. The experience feels
instantaneous because the UI updates optimistically. The application runs
identically on the developer's laptop and in a Docker Compose deployment.

The v1 is deliberately the smallest thing that demonstrates *all four* CRUD
operations against a persistent backend with full test coverage — not the
smallest thing that demonstrates *any one* of them. This is a quality
demonstration, not a feature demonstration.

## 2. Target User

### 2.1 Primary Persona

**Alex, a single-device list-keeper.** Opens the app on a laptop or phone,
wants to jot tasks down and tick them off. Has no patience for sign-up
screens, no need for sync across devices, no expectation of priority
buckets. Uses the app the way they would use a paper sticky-note pad.

### 2.2 Jobs To Be Done

- *When I think of a thing I need to do, I want to capture it without thinking
  about how to capture it.*
- *When I've done a thing, I want to mark it done so I can see my progress.*
- *When a thing is no longer relevant, I want to remove it so my list stays
  small.*
- *When I come back to the app later, I want my list to still be there.*

### 2.3 Non-Users (v1)

- Teams or any multi-user scenario.
- Anyone needing deadlines, recurring tasks, reminders, priorities, or tags.
- Anyone needing multi-device sync.

### 2.4 Key User Journeys

- **UJ-1. Alex captures a new task.**
  - **Persona + context:** Alex remembers they need to call the landlord.
  - **Entry state:** App is open; list visible (may be empty or populated).
  - **Path:** Alex clicks the input field, types "Call landlord", presses Enter.
  - **Climax:** The new Todo appears at the top of the list, marked active.
  - **Resolution:** Input clears, focus stays on input, ready for the next.
  - **Edge case:** Submitting an empty or whitespace-only title is rejected
    inline; the input is not cleared and the error is announced
    accessibly.

- **UJ-2. Alex marks a task complete.**
  - **Persona + context:** Alex has just bought milk.
  - **Entry state:** "Buy milk" exists in the list as an active Todo.
  - **Path:** Alex clicks the checkbox next to "Buy milk".
  - **Climax:** The Todo is visually distinguished as complete (strikethrough,
    dimmed). The count of active items updates.
  - **Resolution:** The Todo remains in the list as a complete item; Alex can
    un-complete it by clicking the checkbox again.

- **UJ-3. Alex deletes a task.**
  - **Persona + context:** A task is no longer relevant.
  - **Entry state:** The Todo exists in the list.
  - **Path:** Alex clicks the delete control on the Todo row.
  - **Climax:** The Todo disappears from the list immediately (optimistic).
  - **Resolution:** If the server returns an error, the Todo reappears with an
    error toast.

- **UJ-4. Alex returns to the app later.**
  - **Persona + context:** Alex closed the tab yesterday, opens it again.
  - **Entry state:** Browser cold-loads the app.
  - **Path:** App boots, briefly shows a loading state, then renders the
    persisted list.
  - **Climax:** The list looks identical to how Alex left it.
  - **Resolution:** Alex resumes adding / completing / deleting.

- **UJ-5. Alex opens the app for the first time.**
  - **Persona + context:** No Todos exist yet.
  - **Entry state:** App boots against an empty database.
  - **Path:** App finishes loading, shows an empty-state illustration with a
    one-line prompt to add the first task.
  - **Climax:** Alex understands what to do without any instruction.
  - **Resolution:** Alex types a Todo and the empty state is replaced by the
    list.

## 3. Glossary

- **Todo** — A single task. Has a `title` (string, 1–200 characters, trimmed,
  required), a `completed` boolean (default `false`), an `id` (string,
  server-generated, opaque to client), a `createdAt` (ISO 8601 timestamp,
  server-set on insert), and an `updatedAt` (ISO 8601 timestamp, server-set
  on insert and on any field change). There is no "owner" field in v1.
- **List** — The set of all Todos in persistent storage, returned in
  `createdAt DESC` order. The List is unscoped (single-user app).
- **Active Todo** — A Todo whose `completed === false`.
- **Complete Todo** — A Todo whose `completed === true`.
- **Empty State** — The UI rendered when the List has zero items.
- **Loading State** — The UI rendered while a fetch is in flight and the
  previous render is stale (e.g. initial load).
- **Error State** — The UI rendered when an API call fails irrecoverably (no
  network, server 5xx). Distinct from inline validation errors.
- **Optimistic Update** — A client-side state change applied before the
  server confirms, with rollback on server error.

## 4. Features

### 4.1 Todo List View

**Description:** When Alex opens the app, the application loads the List from
the backend and renders it. While loading, a skeleton or spinner is shown
(Loading State). If the List is empty, the Empty State is shown. If the load
fails, the Error State is shown with a retry control. Otherwise, the List is
rendered with Active Todos and Complete Todos visually distinguished but
in the same column (no separate tabs). Realizes UJ-4, UJ-5.

**Functional Requirements:**

#### FR-1: Fetch and render the List on app load

Alex can open the app and see their persisted Todos. Realizes UJ-4, UJ-5.

**Consequences (testable):**
- On mount, the frontend issues `GET /api/todos`.
- While the request is in flight, a Loading State is rendered (skeleton rows
  or spinner).
- On success, Todos are rendered in `createdAt DESC` order.
- On failure (network error or HTTP 5xx), an Error State is rendered with a
  visible "Retry" control that re-issues the request.
- The List re-fetches on retry.

#### FR-2: Render the Empty State

Alex understands the app on a cold open with no data. Realizes UJ-5.

**Consequences (testable):**
- If `GET /api/todos` returns `[]`, the Empty State is rendered.
- The Empty State contains a short instructional line (e.g. "Nothing to do.
  Add your first task above.") and is visually distinct from the Loading
  State and Error State.
- The Empty State is announced to assistive tech via appropriate semantics
  (`role="status"` or equivalent).

#### FR-3: Visual distinction between Active and Complete Todos

Alex can see at a glance which tasks remain. Realizes UJ-2.

**Consequences (testable):**
- A Complete Todo renders with `text-decoration: line-through` (or
  semantically equivalent) and reduced opacity.
- An Active Todo renders with full opacity, no strikethrough.
- The distinction is communicated to assistive tech via `aria-checked` on
  the checkbox and is not relying solely on color.

### 4.2 Create Todo

**Description:** An input control at the top of the page accepts a title.
Submitting (Enter or button) creates a Todo at the server, prepends it to the
List, and clears the input. Realizes UJ-1.

**Functional Requirements:**

#### FR-4: Submit a new Todo

Alex can add a Todo by typing a title and pressing Enter.

**Consequences (testable):**
- The input has visible focus on app load.
- Pressing Enter (or clicking the "Add" button) with a non-empty trimmed
  title issues `POST /api/todos` with body `{ "title": "<value>" }`.
- The UI applies an Optimistic Update — the new Todo appears at the top of
  the List immediately with a temporary id.
- On server success, the temporary id is replaced with the server-assigned
  id; on server error, the optimistic Todo is removed and an inline error
  is shown.
- After a successful submission, the input is cleared and re-focused.

#### FR-5: Reject empty / whitespace-only / overlong titles

The user is prevented from creating invalid Todos.

**Consequences (testable):**
- An empty input (length 0 after trim) does not issue a request and shows
  an inline validation message.
- A whitespace-only input (`"   "`) is treated as empty.
- A title longer than 200 characters is rejected client-side and server-side.
- Server returns HTTP 400 with a structured error body for invalid input
  (defense-in-depth — the client validates first, but the server is the
  source of truth).

### 4.3 Toggle Complete

**Description:** Each Todo row has a checkbox. Toggling it flips
`completed` and persists the change. Realizes UJ-2.

**Functional Requirements:**

#### FR-6: Toggle completion of a Todo

Alex can mark a Todo complete and uncomplete it.

**Consequences (testable):**
- Clicking the checkbox issues `PATCH /api/todos/{id}` with body
  `{ "completed": <bool> }`.
- The UI applies an Optimistic Update — the visual distinction (strikethrough
  + dimmed) is applied before the request returns.
- On server success, the UI state is reconciled with the server response.
- On server error, the optimistic change is rolled back and a toast/inline
  error is shown.
- The checkbox is operable via keyboard (Space toggles).

### 4.4 Delete Todo

**Description:** Each Todo row has a delete control. Clicking it removes
the Todo from the List and from persistence. Realizes UJ-3.

**Functional Requirements:**

#### FR-7: Delete a Todo

Alex can remove a Todo from their List.

**Consequences (testable):**
- Clicking the delete control issues `DELETE /api/todos/{id}`.
- The UI applies an Optimistic Update — the Todo disappears from the List
  immediately.
- On server success (HTTP 204), no further UI change.
- On server error, the Todo is restored to its previous position and an
  error toast is shown.
- The delete control is reachable by keyboard with a clear focus indicator
  and an `aria-label` that names the Todo being deleted.

### 4.5 Persistence and Reliability

**Description:** All Todos persist across page reloads and across container
restarts (volume-mounted database). The backend is the source of truth.

**Functional Requirements:**

#### FR-8: Data persists across refresh and restart

Alex's List survives browser refresh and container restart.

**Consequences (testable):**
- After a `POST /api/todos`, reloading the page renders the same Todo.
- After `docker compose down && docker compose up`, the List is unchanged
  (database lives on a named volume).

#### FR-9: Health check endpoint

The deployment platform can verify the backend is alive.

**Consequences (testable):**
- `GET /api/health` returns HTTP 200 with body `{ "status": "ok",
  "version": "<package.json version>", "db": "ok" }`.
- The healthcheck verifies a database round-trip (a trivial `SELECT 1`),
  not just process liveness.
- A failing database round-trip returns HTTP 503 with `{ "status": "error",
  "db": "<error code>" }`.

## 5. Non-Goals (Explicit)

- **No authentication / accounts / multi-user.** All Todos are unscoped
  globally for v1.
- **No deadlines, priorities, tags, recurrence, reminders, notifications.**
- **No multi-device sync** (single SQLite file, no replication).
- **No real-time collaboration.**
- **No offline mode** (the app does not function without network to the API).
- **No undo for delete.** Once deleted, gone. (`[NOTE FOR PM]` revisit if v2
  scope opens — soft delete is a small migration but excluded from v1.)
- **No drag-to-reorder.** The List is sorted by `createdAt DESC` and that is
  not user-configurable in v1.
- **No telemetry / analytics.** Privacy-preserving by absence.
- **No internationalization.** UI strings in English only.

## 6. MVP Scope

### 6.1 In Scope

- FR-1 through FR-9 (above).
- A polished UI with empty, loading, and error states.
- Optimistic updates on create / toggle / delete.
- Backend API with structured error responses and Zod validation.
- SQLite persistence behind Prisma.
- Unit, integration, and E2E tests with ≥70% coverage.
- ≥5 Playwright E2E tests covering the user journeys above.
- Dockerfile + `docker-compose.yml` with healthchecks.
- Accessibility audit (axe-core via Playwright).
- Security review document.

### 6.2 Out of Scope for MVP

- All items in §5 Non-Goals.
- Custom theming / dark mode (`[NOTE FOR PM]` — Tailwind makes this trivial
  in a v1.1 if desired).
- Internationalization scaffolding.
- Telemetry.

## 7. Success Metrics

Stakes here are training-artifact, so metrics are pass/fail acceptance, not
A/B-style quantitative targets.

**Primary**

- **SM-1**: All five user journeys (UJ-1…UJ-5) demonstrably pass an
  end-to-end test. Validates FR-1 through FR-8.
- **SM-2**: `docker compose up` produces a running stack reachable on
  `http://localhost:3000` with a healthy health check. Validates FR-9.
- **SM-3**: Test coverage report shows ≥70% statements/branches/functions
  on application code (excluding generated Prisma client and Next.js
  internals). Validates the full FR set.

**Secondary**

- **SM-4**: Zero critical violations from axe-core on the main view in
  empty, populated, and error states. Validates §4.1, §4.2, §4.3.
- **SM-5**: Security review document enumerates threats (input validation,
  XSS, SQLi, CSRF, secrets handling, container user) with mitigation for
  each. Validates the full FR set.

**Counter-metrics (do not optimize)**

- **SM-C1**: Test count alone is *not* a goal. A coverage report with 95%
  coverage and trivial tests scores worse than 75% with meaningful tests.
  Counterbalances SM-3.
- **SM-C2**: UI feature count is *not* a goal. Adding settings panels,
  keyboard shortcut overlays, or filter tabs to "look more thorough" is a
  failure mode. Counterbalances SM-1.

## 8. Open Questions

1. **Database choice — SQLite vs Postgres.** Brief assumed SQLite per the
   user's stack choice; Architect (Winston) to confirm at architecture phase.
   Resolved: SQLite. See `architecture.md` §4.
2. **Optimistic update strategy — manual vs library.** Whether to hand-roll
   optimistic state in React (`useTransition` / local state) or use
   TanStack Query. Architect to recommend.
   Resolved: manual `useOptimistic` + Server Actions. See `architecture.md` §5.
3. **Where the database file lives.** A bind-mount on the host vs a named
   Docker volume. Architect to decide.
   Resolved: named volume. See `architecture.md` §8.
