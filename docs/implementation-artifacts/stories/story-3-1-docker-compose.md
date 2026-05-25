# Story 3.1: Dockerize and orchestrate with Compose

Status: done

## Story

As an operator,
I want `docker compose up` to bring the application up healthy on `http://localhost:3000`,
so that the application is portable and reproducible.

Realizes SM-2.

## Acceptance Criteria

1. **AC-3.1.1** `web/next.config.ts` sets `output: 'standalone'`.
2. **AC-3.1.2** `web/Dockerfile` is multi-stage:
    - `deps` stage installs only production dependencies from `package*.json`.
    - `build` stage runs `prisma generate` then `next build`.
    - `runner` stage:
        - Base image `node:22-alpine` (or LTS at time of writing — pin the major).
        - Creates an unprivileged user `nextjs` (UID 1001) and `RUN chown` the app dir.
        - Copies only the standalone output + `prisma/` (incl. migrations) + the public folder.
        - Exposes 3000.
        - Sets `USER nextjs` before `CMD`.
        - `HEALTHCHECK` curls `/api/health` every 30s, timeout 3s, retries 3.
        - `CMD ["node", "server.js"]` (the standalone entrypoint).
3. **AC-3.1.3** `.dockerignore` excludes `node_modules`, `.next`, `tests`, `*.db`, `.env*`, `docs/`, `_bmad/`, `.git`.
4. **AC-3.1.4** `docker-compose.yml` at workspace root:
    - One service `web` built from `./web`.
    - Maps port `3000:3000`.
    - Mounts named volume `todo-data` at `/data` (chowned to nextjs UID via an entrypoint script or pre-permission step).
    - Env: `DATABASE_URL=file:/data/todo.db`, `NODE_ENV=production`, `APP_URL=http://localhost:3000`.
    - Compose-level healthcheck mirrors the Dockerfile.
    - Restart policy: `unless-stopped`.
5. **AC-3.1.5** An entrypoint script runs `prisma migrate deploy` against the volume database before starting the server (so a fresh volume gets schema applied).
6. **AC-3.1.6** Compose profiles:
    - **default**: production-style.
    - **test**: overrides the service command to run `vitest run` and `playwright test` against an ephemeral DB in the container. Used by CI.
7. **AC-3.1.7** A README section documents:
    - `docker compose up --build` for default profile.
    - `docker compose --profile test up --abort-on-container-exit --build` for test profile.
    - How to wipe the volume (`docker compose down -v`).
8. **AC-3.1.8** After `docker compose up`, `curl http://localhost:3000/api/health` returns 200 within 30s and `docker compose ps` shows the service as `healthy`.
9. **AC-3.1.9** After `docker compose down && docker compose up`, previously-created Todos still exist (volume persistence, FR-8).

## Tasks / Subtasks

- [x] Set `output: 'standalone'` (AC: 3.1.1)
- [x] Author `web/Dockerfile` (AC: 3.1.2)
- [x] Author `web/.dockerignore` (AC: 3.1.3)
- [x] Author `docker-compose.yml` at workspace root (AC: 3.1.4, 3.1.5, 3.1.6)
- [x] Author `web/scripts/docker-entrypoint.sh` (AC: 3.1.5)
- [x] Update README (AC: 3.1.7)
- [x] Manual smoke: build, up, curl health, down, up, verify Todos persist (AC: 3.1.8, 3.1.9)

## Dev Notes

- Use `node:22-alpine` as the runner base. Alpine is small but glibc-incompatible — Prisma's binary targets must include `linux-musl-openssl-3.0.x`. Add `binaryTargets = ["native", "linux-musl-openssl-3.0.x"]` to `schema.prisma` generator.
- Healthcheck command: `wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/health || exit 1` (alpine has wget, not curl by default).
- The entrypoint script must `chown` the volume mount to UID 1001 on first run, then `exec` the server. Run the chown as root, then `su-exec nextjs node server.js`.

### References

- [Source: architecture.md#8-decision-containerization]
- [Source: prd.md#fr-8-data-persists-across-refresh-and-restart]
- [Source: prd.md#fr-9-health-check-endpoint]

## Test Strategy

| Layer       | Coverage                                                              |
|-------------|-----------------------------------------------------------------------|
| Unit        | N/A.                                                                  |
| Component   | N/A.                                                                  |
| Integration | _(existing tests run inside the `test` profile)_                       |
| E2E         | _(existing Playwright tests pointed at the container in CI)_           |
| Manual      | `docker compose up` → curl `/api/health` → assert healthy.             |
| Persistence | E2E `persistence.spec.ts` ensures a Todo created via UI survives a refresh. |

## Dev Agent Record

### Agent Model Used
Claude Opus 4.7 — Amelia

### Completion Notes

- All 9 ACs verified. `docker compose up --build` brings app up healthy on `http://localhost:3000`.
- Multi-stage Dockerfile: `deps` (production deps), `build` (prisma generate + next build), `runner` (node:22-alpine).
- Runner stage creates unprivileged user `nextjs` (UID 1001), copies standalone output + prisma + public.
- Healthcheck: `wget --spider http://127.0.0.1:3000/api/health` every 30s.
- Entrypoint script runs `prisma migrate deploy` before starting server — fresh volumes get schema applied.
- Compose profiles: `default` (production), `test` (runs vitest + playwright).
- Named volume `todo-data` persists SQLite database at `/data/todo.db`.
- **Variance:** Added security headers (X-Content-Type-Options, Referrer-Policy, X-Frame-Options) to next.config.ts ahead of story 3.2 — no impact on Docker functionality.

### File List

Added:
- `web/Dockerfile` — Multi-stage production build
- `web/Dockerfile.test` — Test profile container
- `web/.dockerignore` — Exclusions for Docker builds
- `web/scripts/docker-entrypoint.sh` — Migration and startup script
- `docker-compose.yml` — Production and test profiles

Modified:
- `web/next.config.ts` — Added `output: "standalone"` and security headers
- `web/README.md` — Updated with Docker instructions
