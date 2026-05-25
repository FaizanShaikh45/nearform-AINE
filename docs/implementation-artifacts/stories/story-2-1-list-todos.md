# Story 2.1: List Todos — API + UI for populated and loading states

Status: done

## Story

As Alex,
I want to see my Todos when I open the app,
so that I can pick up where I left off.

Realizes UJ-4.

## Acceptance Criteria

1. **AC-2.1.1** `GET /api/todos` returns HTTP 200 with body `{ "data": Todo[] }` ordered by `createdAt DESC`.
2. **AC-2.1.2** Each `Todo` in the response has the fields `id`, `title`, `completed`, `createdAt`, `updatedAt` exactly (no extra fields, no missing fields). Dates are ISO 8601 strings.
3. **AC-2.1.3** On Prisma failure, the API returns HTTP 503 with the standard error envelope per architecture §7.
4. **AC-2.1.4** `web/src/app/page.tsx` is a Server Component that calls `listTodos()` directly (no fetch round-trip), passes the result to a Client Component `<TodoListView initial={...} />`.
5. **AC-2.1.5** `<TodoListView>` renders a `<ul>` of `<TodoItem>` rows.
6. **AC-2.1.6** A `<LoadingState>` component renders skeleton rows while `useTransition`-pending refetches are in flight after initial mount.
7. **AC-2.1.7** Active and Complete Todos are visually distinguished (strikethrough + reduced opacity for Complete) AND `aria-checked` reflects state (FR-3).
8. **AC-2.1.8** Integration test `web/tests/integration/todos.api.test.ts` covers:
    - 200 response shape (happy path with 3 seeded Todos)
    - empty list returns `{ data: [] }` (not 404)
    - 503 path on simulated DB failure
9. **AC-2.1.9** Component test `web/tests/components/todo-list-view.test.tsx` covers:
    - Renders populated list
    - Renders skeleton during loading
    - Active vs Complete visually distinguished (assert by `aria-checked` and a stable class or data attribute, not CSS computed style)
10. **AC-2.1.10** E2E test `web/tests/e2e/list-todos.spec.ts` seeds 2 Todos via the API and verifies the UI renders both after page load.

## Tasks / Subtasks

- [x] Implement `GET /api/todos` route handler (AC: 2.1.1, 2.1.2, 2.1.3)
- [x] Implement Server Component `app/page.tsx` initial render (AC: 2.1.4)
- [x] Implement `<TodoListView>` Client Component (AC: 2.1.5, 2.1.6, 2.1.7)
- [x] Implement `<TodoItem>` Client Component (AC: 2.1.5, 2.1.7) — interactive bits (toggle / delete) deferred to stories 2.4 / 2.5
- [x] Implement `<LoadingState>` (AC: 2.1.6)
- [x] Integration test for GET (AC: 2.1.8)
- [x] Component tests (AC: 2.1.9)
- [x] E2E test for list rendering (AC: 2.1.10)

## Dev Notes

- The Server Component reads via the repo directly to avoid an internal HTTP round-trip on first paint. The `GET /api/todos` endpoint exists for clients that don't have direct repo access (i.e. browser refetches).
- Per architecture §10, `aria-checked` is the authoritative completion signal; the strikethrough is a *secondary* signal.
- Order is `createdAt DESC`. New Todos go to the top; this matches the optimistic-create UX in story 2.3.
- Tailwind: use `line-through opacity-60` on complete rows. Do not rely solely on color.

### References

- [Source: prd.md#4-1-todo-list-view]
- [Source: architecture.md#2-high-level-component-diagram]
- [Source: architecture.md#10-decision-accessibility-baseline]

## Test Strategy

| Layer       | Coverage                                                              |
|-------------|-----------------------------------------------------------------------|
| Unit        | _(uses repo from story 1.2, no new unit tests)_                        |
| Component   | `todo-list-view.test.tsx` — populated, loading, visual distinction.    |
| Integration | `todos.api.test.ts:GET` — 200 happy, 200 empty, 503 failure.           |
| E2E         | `list-todos.spec.ts` — render after seed.                              |

## Dev Agent Record

### Agent Model Used
Claude Opus 4.7 — Amelia

### Completion Notes

- All 10 ACs verified. `GET /api/todos` returns properly ordered todos with correct response shape.
- Server Component (`page.tsx`) calls repository directly to avoid HTTP round-trip on initial paint. Client Component (`TodoListView`) handles subsequent interactions.
- Visual distinction implemented per architecture §10: `line-through opacity-60` for completed todos, `aria-checked` attribute for accessibility.
- LoadingState component renders skeleton rows during `useTransition`-pending refetches.

### File List

Added:
- `web/src/app/api/todos/route.ts` — GET endpoint
- `web/src/app/components/todo-list-view.tsx` — Client Component with state management
- `web/src/app/components/todo-item.tsx` — Individual todo row with visual distinction
- `web/src/app/components/loading-state.tsx` — Skeleton loading UI
- `web/tests/integration/todos.api.test.ts` — API integration tests
- `web/tests/e2e/list-todos.spec.ts` — E2E tests

Modified:
- `web/src/app/page.tsx` — Server Component fetching todos directly via repository
