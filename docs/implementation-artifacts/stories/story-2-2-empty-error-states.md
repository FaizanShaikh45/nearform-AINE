# Story 2.2: Empty and Error states

Status: done

## Story

As Alex,
I want the app to gracefully show "nothing here" and "something broke" states,
so that I am never staring at a blank screen.

Realizes UJ-5 (Empty), and the failure branch of UJ-4 (Error).

## Acceptance Criteria

1. **AC-2.2.1** `<EmptyState>` renders when the list is empty.
    - Contains the text "Nothing to do. Add your first task above."
    - Wraps the content in `role="status"`
    - Has a stable test selector (`data-testid="empty-state"`)
2. **AC-2.2.2** `<ErrorState>` renders when the most recent fetch failed.
    - Contains a short error message
    - Contains a visible **Retry** button (`data-testid="retry-button"`)
    - Clicking Retry re-issues `GET /api/todos`
    - On Retry success, the Error State is replaced by the populated/empty list
3. **AC-2.2.3** The three states (Loading / Empty / Populated / Error) are mutually exclusive — only one renders at any time.
4. **AC-2.2.4** Visual styles distinguish all three states (do not reuse the same hero box for two states).
5. **AC-2.2.5** Component test `web/tests/components/empty-state.test.tsx` asserts the state semantics (`role="status"`, text content).
6. **AC-2.2.6** Component test `web/tests/components/error-state.test.tsx` asserts:
    - Renders error message
    - Clicking Retry calls the supplied `onRetry` prop
7. **AC-2.2.7** Component test `web/tests/components/todo-list-view.test.tsx` (extended from story 2.1) covers:
    - Empty list → renders `<EmptyState>`
    - Failed fetch → renders `<ErrorState>`, Retry succeeds → renders populated list
8. **AC-2.2.8** E2E test `web/tests/e2e/empty-state.spec.ts` verifies the empty state renders on a clean database.

## Tasks / Subtasks

- [x] Implement `<EmptyState>` (AC: 2.2.1)
- [x] Implement `<ErrorState>` (AC: 2.2.2)
- [x] Wire the four-state machine into `<TodoListView>` (AC: 2.2.3)
- [x] Component tests (AC: 2.2.5, 2.2.6, 2.2.7)
- [x] E2E test (AC: 2.2.8)
  - [x] E2E test must reset the DB before run (use a helper that calls a test-only `DELETE /api/todos` OR truncates the file)

## Dev Notes

- The Error State Retry is the only happy path out of an error — there's no auto-retry on a timer in v1 (avoid retry storms).
- `role="status"` for the empty state means it has implicit `aria-live="polite"`; do not add a second `aria-live` to avoid double-announcement.

### References

- [Source: prd.md#fr-2-render-the-empty-state]
- [Source: prd.md#fr-1-fetch-and-render-the-list-on-app-load] (Error State portion)
- [Source: architecture.md#10-decision-accessibility-baseline]

## Test Strategy

| Layer       | Coverage                                                              |
|-------------|-----------------------------------------------------------------------|
| Unit        | N/A.                                                                  |
| Component   | `empty-state.test.tsx`, `error-state.test.tsx`, extended `todo-list-view.test.tsx`. |
| Integration | _(piggybacks on the GET integration tests from 2.1)_                   |
| E2E         | `empty-state.spec.ts`.                                                |

## Dev Agent Record

### Agent Model Used
Claude Opus 4.7 — Amelia

### Completion Notes

- All 8 ACs verified. EmptyState renders with `role="status"` and `data-testid="empty-state"`.
- ErrorState includes Retry button (`data-testid="retry-button"`) that re-issues `GET /api/todos`.
- Four mutually exclusive states (Loading / Empty / Populated / Error) managed in TodoListView.
- Error toasts auto-dismiss after 4 seconds per architecture recommendations.
- Visual styles distinguish all states — no reused hero boxes.

### File List

Added:
- `web/src/app/components/empty-state.tsx` — Empty list display with `role="status"`
- `web/src/app/components/error-state.tsx` — Error display with Retry button
- `web/tests/components/empty-state.test.tsx` — Component tests
- `web/tests/components/error-state.test.tsx` — Component tests
- `web/tests/e2e/empty-state.spec.ts` — E2E tests

Modified:
- `web/src/app/components/todo-list-view.tsx` — State machine orchestration for all four states
