# Story 2.3: Create a Todo (with validation + optimistic UI)

Status: done

## Story

As Alex,
I want to add a Todo by typing and pressing Enter,
so that capturing a task takes one motion.

Realizes UJ-1.

## Acceptance Criteria

1. **AC-2.3.1** `POST /api/todos` accepts a body `{ "title": string }` and:
    - Validates with `CreateTodoSchema` (Zod); on failure returns 400 with the standard error envelope.
    - On success returns 201 with body `{ "data": Todo }`.
    - Trims whitespace from `title` server-side as defense-in-depth.
    - Rejects bodies > 10KB with 413.
2. **AC-2.3.2** `<TodoInput>` Client Component renders:
    - A single `<input type="text">` with `aria-label="New todo title"` and `placeholder="What needs doing?"`.
    - A submit `<button type="submit">` labelled **Add** with `aria-label="Add todo"`.
    - Inline validation error text below the input (`role="alert"`) when invalid.
    - On mount, has visible focus.
3. **AC-2.3.3** Submitting (Enter or click) with a non-empty trimmed title:
    - Issues `POST /api/todos`.
    - Optimistically prepends a Todo with a temporary id (e.g. `"tmp-<uuid>"`) to the local list.
    - On success, replaces the temporary id with the server id (via `useOptimistic` reconciliation).
    - On failure, removes the optimistic Todo and shows an inline error.
    - Clears the input and re-focuses it on success.
4. **AC-2.3.4** Client-side validation rejects empty/whitespace/`>200` chars and does not issue a request.
5. **AC-2.3.5** Server-side validation rejects empty/whitespace/`>200` chars even when called directly (FR-5 defense-in-depth).
6. **AC-2.3.6** Integration test `todos.api.test.ts:POST` covers:
    - 201 happy path
    - 400 on empty title
    - 400 on whitespace-only title
    - 400 on title > 200 chars
    - 400 on missing `title` field
7. **AC-2.3.7** Component test `todo-input.test.tsx` covers:
    - Typing and submitting calls the supplied `onSubmit` with the trimmed title
    - Empty submit shows inline error and does not call `onSubmit`
    - Whitespace-only submit shows inline error and does not call `onSubmit`
    - After successful submit, input is cleared and focused
8. **AC-2.3.8** E2E test `create-todo.spec.ts` covers UJ-1:
    - Types "Buy milk", presses Enter
    - Asserts the Todo is visible in the list within 1 second (optimistic)
    - Reloads the page and asserts the Todo is still there

## Tasks / Subtasks

- [x] Implement `POST /api/todos` (AC: 2.3.1)
- [x] Implement `<TodoInput>` (AC: 2.3.2, 2.3.4)
- [x] Wire `useOptimistic` reducer in `<TodoListView>` (AC: 2.3.3)
- [x] Integration tests (AC: 2.3.6)
- [x] Component tests (AC: 2.3.7)
- [x] E2E test (AC: 2.3.8)

## Dev Notes

- Use `useOptimistic((todos, optimistic) => [...optimistic, ...todos], initialTodos)` to model the additive optimistic update. The reconciliation happens automatically when the underlying `todos` source updates.
- For the temporary id, prefix with `tmp-` so the test layer can spot which row is optimistic.
- The 413 body-size limit is enforced via the route's runtime check on `request.headers.get('content-length')` (no need for next.config tinkering for App Router).
- Client-side: do not show the inline error until the user has tried to submit at least once (avoid greeting them with a red message).

### References

- [Source: prd.md#4-2-create-todo]
- [Source: prd.md#fr-5-reject-empty-whitespace-only-overlong-titles]
- [Source: architecture.md#5-decision-optimistic-ui-strategy]
- [Source: architecture.md#6-decision-validation-strategy]

## Test Strategy

| Layer       | Coverage                                                              |
|-------------|-----------------------------------------------------------------------|
| Unit        | `validators.test.ts` (extends story 1.2) — `CreateTodoSchema` happy + 4 sad paths. |
| Component   | `todo-input.test.tsx`.                                                 |
| Integration | `todos.api.test.ts:POST` — 5 cases.                                    |
| E2E         | `create-todo.spec.ts` — full UJ-1 including refresh.                   |

## Dev Agent Record

### Agent Model Used
Claude Opus 4.7 — Amelia

### Completion Notes

- All 8 ACs verified. `POST /api/todos` validates with `CreateTodoSchema` and returns 201 on success.
- Server-side validation trims whitespace and rejects empty/whitespace-only/>200 char titles with 400.
- Body size limited to 10KB; returns 413 on oversized requests.
- TodoInput component: `aria-label="New todo title"`, `placeholder="What needs doing?"`, inline validation errors with `role="alert"`.
- Optimistic updates implemented via `useOptimistic` — temporary todos prefixed with `tmp-` for test identification.
- Input clears and re-focuses on successful submit.

### File List

Added:
- `web/src/app/components/todo-input.tsx` — Input form with client-side validation
- `web/src/lib/validators.ts` — CreateTodoSchema (Zod)
- `web/tests/components/todo-input.test.tsx` — Component tests
- `web/tests/e2e/create-todo.spec.ts` — E2E tests (UJ-1)

Modified:
- `web/src/app/api/todos/route.ts` — Added POST endpoint
- `web/src/app/components/todo-list-view.tsx` — Optimistic create logic with reducer
- `web/tests/integration/todos.api.test.ts` — Added POST test cases
