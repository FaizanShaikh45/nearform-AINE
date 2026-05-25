---
title: Todo App — Epic Breakdown
status: final
created: 2026-05-20
updated: 2026-05-20
inputs:
  - docs/planning-artifacts/prds/prd-todo-app-2026-05-20/prd.md
  - docs/planning-artifacts/architecture/architecture-todo-app-2026-05-20/architecture.md
---

# Todo App — Epic Breakdown

## Overview

This document decomposes the PRD and architecture decisions for the Todo App
into three epics totalling **9 stories**. Each story has a separate file under
`../stories/` with full acceptance criteria, tasks, and a test strategy
covering unit / integration / component / E2E layers.

## Requirements Inventory

### Functional Requirements

- **FR-1** Fetch and render the List on app load
- **FR-2** Render the Empty State
- **FR-3** Visual distinction between Active and Complete Todos
- **FR-4** Submit a new Todo (with Optimistic Update)
- **FR-5** Reject empty / whitespace-only / overlong titles (client + server)
- **FR-6** Toggle completion of a Todo (with Optimistic Update)
- **FR-7** Delete a Todo (with Optimistic Update)
- **FR-8** Data persists across refresh and restart
- **FR-9** Health check endpoint (with DB round-trip)

### Non-Functional Requirements

- **NFR-1** Test coverage ≥70% (SM-3)
- **NFR-2** Zero critical axe-core violations (SM-4)
- **NFR-3** `docker compose up` produces a healthy, reachable stack (SM-2)
- **NFR-4** Documented security review (SM-5)
- **NFR-5** Responsive across desktop and mobile widths
- **NFR-6** Optimistic UI updates feel instantaneous

### Additional Requirements

- BMAD artifacts (this folder).
- README documenting setup, run, test, and the AI integration log.

### FR Coverage Map

| Requirement | Epic | Story |
|-------------|------|-------|
| Project scaffolding (foundation) | E1 | 1.1, 1.2 |
| FR-9 Health check | E1 | 1.3 |
| FR-1 List load + FR-2 Empty + FR-3 Visual distinction | E2 | 2.1, 2.2 |
| FR-4 Create + FR-5 Validation | E2 | 2.3 |
| FR-6 Toggle | E2 | 2.4 |
| FR-7 Delete | E2 | 2.5 |
| FR-8 Persistence (deployment) + NFR-3 Compose | E3 | 3.1 |
| NFR-2 Accessibility | E3 | 3.2 |
| NFR-4 Security review | E3 | 3.2 |
| NFR-1 Coverage | spans all | enforced in CI step in 3.1 |

## Epic List

- **Epic 1 — Foundation:** Project scaffold, test infrastructure, persistence
  layer, health check. *Goal:* a developer can `npm test` and `npm run dev`
  and hit `/api/health`. Nothing user-facing yet.
- **Epic 2 — Todo Application:** Implement the user-visible behaviour. CRUD
  endpoints, UI components, optimistic updates, all UI states. *Goal:* the
  application satisfies UJ-1…UJ-5 against a local dev server.
- **Epic 3 — Production-Ready Deployment & QA:** Docker, compose, accessibility
  audit, security review. *Goal:* `docker compose up` produces a healthy
  stack; all QA gates pass.

---

## Epic 1: Foundation

*Goal: a working Next.js app with Prisma + SQLite, Vitest + Playwright
configured, and a health-check route — all tested.*

### Story 1.1: Initialize project + test infrastructure

As a developer,
I want a Next.js project with Vitest and Playwright pre-configured,
so that subsequent stories can be implemented test-first.

**File:** `../stories/story-1-1-init-project.md`

### Story 1.2: Set up Prisma + SQLite persistence

As a developer,
I want the Todo data model defined in Prisma against SQLite,
so that the API can persist Todos durably.

**File:** `../stories/story-1-2-prisma-sqlite.md`

### Story 1.3: Health-check endpoint with DB round-trip

As an operator,
I want `GET /api/health` to verify the database is reachable,
so that Docker can determine container health correctly.

**File:** `../stories/story-1-3-health-check.md`

---

## Epic 2: Todo Application

*Goal: implement all five user journeys (UJ-1…UJ-5) with optimistic UI.*

### Story 2.1: List Todos — API + UI for populated and loading states

As Alex,
I want to see my Todos when I open the app,
so that I can pick up where I left off.

**File:** `../stories/story-2-1-list-todos.md`

### Story 2.2: Empty and Error states

As Alex,
I want the app to gracefully show "nothing here" and "something broke" states,
so that I am never staring at a blank screen.

**File:** `../stories/story-2-2-empty-error-states.md`

### Story 2.3: Create a Todo (with validation + optimistic UI)

As Alex,
I want to add a Todo by typing and pressing Enter,
so that capturing a task takes one motion.

**File:** `../stories/story-2-3-create-todo.md`

### Story 2.4: Toggle completion (with optimistic UI)

As Alex,
I want to mark a Todo complete (and un-complete) with one click,
so that I can track what's done and what isn't.

**File:** `../stories/story-2-4-toggle-todo.md`

### Story 2.5: Delete a Todo (with optimistic UI)

As Alex,
I want to remove a Todo with one click,
so that my list stays small and relevant.

**File:** `../stories/story-2-5-delete-todo.md`

---

## Epic 3: Production-Ready Deployment & QA

*Goal: ship a containerized, healthchecked, audited stack.*

### Story 3.1: Dockerize and orchestrate with Compose

As an operator,
I want `docker compose up` to bring the application up healthy on
`http://localhost:3000`,
so that the application is portable and reproducible.

**File:** `../stories/story-3-1-docker-compose.md`

### Story 3.2: Accessibility audit + Security review

As a stakeholder,
I want documented evidence that the app meets WCAG AA and has been reviewed
for common vulnerabilities,
so that I can ship it with confidence.

**File:** `../stories/story-3-2-a11y-security.md`
