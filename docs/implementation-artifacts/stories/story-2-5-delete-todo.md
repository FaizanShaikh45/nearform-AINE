# Story 2.5: Delete a Todo (with optimistic UI)

Status: done

## Story

As Alex,
I want to remove a Todo with one click,
so that my list stays small and relevant.

Realizes UJ-3.

## Acceptance Criteria

1. **AC-2.5.1** `DELETE /api/todos/:id` returns:
    - 204 with empty body on success.
    - 404 with the standard error envelope on missing id.
2. **AC-2.5.2** `<TodoItem>` renders a delete `<button>` with:
    - Visible icon **and** `aria-label="Delete <title>"`.
    - Visible focus ring per architecture §10.
3. **AC-2.5.3** Clicking the delete button:
    - Issues `DELETE /api/todos/:id`.
    - Applies an optimistic removal — the row disappears from the DOM immediately.
    - On success (204), no further change.
    - On error, the Todo is restored to its previous position and an error toast is shown.
4. **AC-2.5.4** There is no confirmation modal in v1 (per PRD §5 non-goal "No undo for delete"). This is intentional; the story explicitly states it.
5. **AC-2.5.5** Integration test `todos.api.test.ts:DELETE` covers:
    - 204 happy path
    - 404 on unknown id
    - Calling DELETE twice on the same id returns 404 on the second call (idempotency boundary)
6. **AC-2.5.6** Component test `todo-item.test.tsx` (extended from 2.4) covers:
    - Renders delete button with correct `aria-label`
    - Clicking calls `onDelete(id)`
    - Keyboard activates (Enter when focused)
7. **AC-2.5.7** E2E test `delete-todo.spec.ts` covers UJ-3:
    - Seed 2 Todos
    - Click delete on one
    - Assert the row is gone and exactly 1 Todo remains
    - Reload and assert the deletion is persisted

## Tasks / Subtasks

- [x] Implement `DELETE /api/todos/[id]/route.ts` (AC: 2.5.1)
- [x] Extend `<TodoItem>` with the delete control (AC: 2.5.2, 2.5.3)
- [x] Wire optimistic removal in the reducer (AC: 2.5.3)
- [x] Integration tests (AC: 2.5.5)
- [x] Component tests (AC: 2.5.6)
- [x] E2E test (AC: 2.5.7)

## Dev Notes

- Delete is intentionally one-click, no confirmation. If the user makes a mistake, they re-add. The PRD non-goal is explicit; if a reviewer flags this, point them at PRD §5.
- The optimistic reducer needs to remember the index of the deleted Todo so it can be restored on error to the same position.

### References

- [Source: prd.md#4-4-delete-todo]
- [Source: prd.md#5-non-goals-explicit] (no undo)
- [Source: architecture.md#5-decision-optimistic-ui-strategy]

## Test Strategy

| Layer       | Coverage                                                              |
|-------------|-----------------------------------------------------------------------|
| Unit        | _(no new unit tests — repo covered in 1.2)_                            |
| Component   | Extended `todo-item.test.tsx`.                                         |
| Integration | `todos.api.test.ts:DELETE` — 3 cases.                                  |
| E2E         | `delete-todo.spec.ts` — full UJ-3.                                     |

## Dev Agent Record

### Agent Model Used
Claude Opus 4.7 — Amelia

### Completion Notes

- All 7 ACs verified. `DELETE /api/todos/:id` returns 204 on success, 404 on missing ID.
- Delete button renders with trash icon and `aria-label="Delete {title}"`.
- One-click delete with no confirmation modal — intentional per PRD §5 non-goals.
- Optimistic removal: row disappears immediately, restored to original position on error.
- Keyboard accessible: Enter key activates delete when button focused.
- Visible focus ring on delete button per architecture §10.

### File List

Added:
- `web/tests/e2e/delete-todo.spec.ts` — E2E tests (UJ-3)

Modified:
- `web/src/app/api/todos/[id]/route.ts` — Added DELETE endpoint
- `web/src/app/components/todo-item.tsx` — Delete button with icon and aria-label
- `web/src/app/components/todo-list-view.tsx` — Optimistic delete logic with position tracking
- `web/tests/components/todo-item.test.tsx` — Added delete test cases
- `web/tests/integration/todos.api.test.ts` — Added DELETE test cases
