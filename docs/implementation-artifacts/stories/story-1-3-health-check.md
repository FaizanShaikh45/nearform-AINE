# Story 1.3: Health-check endpoint with DB round-trip

Status: done

## Story

As an operator,
I want `GET /api/health` to verify the database is reachable,
so that Docker can determine container health correctly.

## Acceptance Criteria

1. **AC-1.3.1** `web/src/app/api/health/route.ts` exports a `GET` handler that:
    - Executes a trivial SQL round-trip via Prisma (e.g. `prisma.$queryRaw\`SELECT 1\``).
    - On success returns HTTP 200 with body `{ "status": "ok", "version": "<package.json version>", "db": "ok" }`.
    - On failure returns HTTP 503 with body `{ "status": "error", "db": "<error message>" }`.
    - Adds `Cache-Control: no-store` to the response.
2. **AC-1.3.2** Integration test `web/tests/integration/health.api.test.ts` covers:
    - Happy path: GET returns 200 and body matches contract.
    - Failure path: simulate DB unreachable (e.g. close client) and assert 503 + error envelope.
3. **AC-1.3.3** The `version` field reflects `package.json#version` at runtime (read once at module load).
4. **AC-1.3.4** The integration test runs against a real (per-test-file) SQLite DB per architecture §9.

## Tasks / Subtasks

- [x] Implement `app/api/health/route.ts` (AC: 1.3.1, 1.3.3)
- [x] Implement integration test scaffolding helper (AC: 1.3.4)
  - [x] A `tests/helpers/test-db.ts` that creates an isolated SQLite DB, runs `prisma migrate deploy`, sets `DATABASE_URL`, and returns a teardown function. (done in Story 1.2)
- [x] Write `health.api.test.ts` (AC: 1.3.2)
- [x] Verify `npm run test:coverage` shows the new code covered

## Dev Notes

- The architect (§8) chose to query `/api/health` from the Docker `HEALTHCHECK`. The 503 path must exist and be returned within a few hundred ms so Docker's healthcheck timeout doesn't flap.
- Integration tests can use Next.js's `unstable_revalidatePath`-style import of the route handler directly, OR use `next-test-api-route-handler` for full middleware fidelity. Either is acceptable; pick the simpler one for this story.
- Do not log the full DB error to stdout in the failure path; log a level=error event with a stable code (`DB_UNAVAILABLE`) and surface only `error.code` in the response body if available, falling back to `"db_unavailable"`.

### References

- [Source: prd.md#fr-9-health-check-endpoint]
- [Source: architecture.md#7-decision-error-model]
- [Source: architecture.md#11-decision-security-baseline] (logging discipline)

## Test Strategy

| Layer       | Coverage                                                              |
|-------------|-----------------------------------------------------------------------|
| Unit        | None — the route is thin glue; covered at integration layer.           |
| Component   | N/A.                                                                  |
| Integration | `health.api.test.ts` — 200 happy path and 503 failure path.            |
| E2E         | Implicit (story 3.1 uses `/api/health` from Docker HEALTHCHECK).       |

## Dev Agent Record

### Agent Model Used
Claude Opus 4.5 — Amelia

### Completion Notes

- All 4 ACs verified. `npm test` → 20 passing (17 from previous + 3 new health tests).
- **Manual verification:** `curl http://localhost:3000/api/health` returns `{"status":"ok","version":"0.1.0","db":"ok"}` with 200 status.
- Integration tests use `vi.doMock` to simulate DB failure scenarios without needing a separate failing database.
- The route handler reads `package.json` version at module load time (AC-1.3.3).
- `Cache-Control: no-store` header is set on all responses to prevent caching of health status.
- Error path extracts Prisma error code (e.g., `P1001`) if available, falls back to `"db_unavailable"`.
- Test helper `test-db.ts` was already created in Story 1.2, reused here.

### File List

Added:
- `web/src/app/api/health/route.ts`
- `web/tests/integration/health.api.test.ts`
