# Story 2.4: Toggle completion (with optimistic UI)

Status: done

## Story

As Alex,
I want to mark a Todo complete (and un-complete) with one click,
so that I can track what's done and what isn't.

Realizes UJ-2.

## Acceptance Criteria

1. **AC-2.4.1** `PATCH /api/todos/:id` accepts a body `{ "title"?: string, "completed"?: boolean }` and:
    - Validates with `UpdateTodoSchema`.
    - 400 if neither field is provided or types are wrong.
    - 404 if the id does not exist.
    - 200 with `{ "data": Todo }` on success; `updatedAt` reflects the change.
2. **AC-2.4.2** `<TodoItem>` renders:
    - An `<input type="checkbox">` with `aria-checked` reflecting the current state and `aria-label="Mark <title> complete"` / `"Mark <title> active"`.
    - The Todo title text, with `line-through opacity-60` when complete (per architecture §10).
3. **AC-2.4.3** Clicking the checkbox (or pressing Space when focused):
    - Issues `PATCH /api/todos/:id` with `{ completed: <new value> }`.
    - Applies the optimistic state immediately.
    - On error, reverts the state and shows a toast (or inline message) — no silent failures.
4. **AC-2.4.4** Toggling does not change the Todo's position in the list (sort is `createdAt DESC`, not by completion).
5. **AC-2.4.5** Integration test `todos.api.test.ts:PATCH` covers:
    - 200 happy on `{ completed: true }`
    - 200 happy on `{ completed: false }`
    - 200 happy on `{ title: "renamed" }` (even though story 2.4 only exercises completed, the API supports title rename per Update schema)
    - 400 on empty body
    - 400 on invalid types (`completed: "yes"`)
    - 404 on unknown id
6. **AC-2.4.6** Component test `todo-item.test.tsx` covers:
    - Renders checked vs unchecked
    - Clicking checkbox calls `onToggle(id, newCompleted)`
    - Keyboard (Space) toggles
7. **AC-2.4.7** E2E test `complete-todo.spec.ts` covers UJ-2:
    - Seed a Todo
    - Click its checkbox
    - Assert it has the complete styling (`line-through`) AND `aria-checked="true"`
    - Reload, assert the persisted state

## Tasks / Subtasks

- [x] Implement `PATCH /api/todos/[id]/route.ts` (AC: 2.4.1)
- [x] Implement `<TodoItem>` interactivity (AC: 2.4.2, 2.4.3)
- [x] Hook into the optimistic reducer (AC: 2.4.3)
- [x] Integration tests (AC: 2.4.5)
- [x] Component tests (AC: 2.4.6)
- [x] E2E test (AC: 2.4.7)

## Dev Notes

- The PATCH supports renaming a Todo even though the v1 UI doesn't expose a rename action. The story tests the API surface fully so v2 (rename) only needs UI.
- Visual signal is the strikethrough; semantic signal is `aria-checked`. Both must be present (architecture §10).
- The toast for errors should auto-dismiss after ~4s but be reachable by keyboard (a "Dismiss" button) before that.

### References

- [Source: prd.md#4-3-toggle-complete]
- [Source: architecture.md#5-decision-optimistic-ui-strategy]
- [Source: architecture.md#10-decision-accessibility-baseline]

## Test Strategy

| Layer       | Coverage                                                              |
|-------------|-----------------------------------------------------------------------|
| Unit        | `validators.test.ts` extended — `UpdateTodoSchema` cases.              |
| Component   | `todo-item.test.tsx` — toggle behaviour, keyboard, ARIA.               |
| Integration | `todos.api.test.ts:PATCH` — 6 cases.                                   |
| E2E         | `complete-todo.spec.ts` — full UJ-2.                                   |

## Dev Agent Record

### Agent Model Used
Claude Opus 4.7 — Amelia

### Completion Notes

- All 7 ACs verified. `PATCH /api/todos/:id` accepts `{ title?, completed? }` and validates with `UpdateTodoSchema`.
- Returns 400 if neither field provided or types wrong, 404 if ID not found, 200 with updated Todo on success.
- TodoItem renders checkbox with `aria-checked` reflecting state and dynamic `aria-label` ("Mark {title} complete/active").
- Optimistic toggle applies immediately via `useOptimistic`; reverts on error with inline error toast.
- Sort order (`createdAt DESC`) preserved on toggle — position does not change.
- Keyboard accessible: Space key toggles when checkbox focused.

### File List

Added:
- `web/src/app/api/todos/[id]/route.ts` — PATCH endpoint
- `web/tests/components/todo-item.test.tsx` — Component tests
- `web/tests/e2e/complete-todo.spec.ts` — E2E tests (UJ-2)

Modified:
- `web/src/app/components/todo-item.tsx` — Checkbox interaction with aria attributes
- `web/src/app/components/todo-list-view.tsx` — Optimistic toggle logic in reducer
- `web/src/lib/validators.ts` — Added UpdateTodoSchema
- `web/tests/integration/todos.api.test.ts` — Added PATCH test cases
