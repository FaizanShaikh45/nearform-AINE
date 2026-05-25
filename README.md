# Todo App — Spec-Driven Development with BMAD

A full-stack personal task management application built using the **BMAD Framework** to demonstrate **Spec-Driven Development (SDD)** end-to-end: from product brief through architecture, stories, implementation, testing, and containerized deployment.

## What This Is

This project is a training artifact demonstrating how to apply the BMAD methodology to build a complete, well-tested, deployable application. Every feature is:

- Traceable to a PRD requirement
- Realized by stories with explicit acceptance criteria
- Implemented test-first
- Documented with decision logs

The application itself is intentionally minimal — a single-user todo list with create, complete, and delete functionality — because the *methodology* is the deliverable, not the feature breadth.

## Quick Start

```bash
# From the repository root
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000) to use the app.

To verify the container is healthy:

```bash
curl http://localhost:3000/api/health
```

See [`web/README.md`](web/README.md) for local development setup and testing commands.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | SQLite via Prisma ORM |
| Styling | Tailwind CSS |
| Testing | Vitest (unit/integration), Playwright (E2E) |
| Package Manager | pnpm |
| Container | Docker with Alpine Linux |

## Project Structure

```
SDD/
├── web/                          # Next.js application
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/              # REST API routes
│   │   │   ├── components/       # React components
│   │   │   └── page.tsx          # Home page
│   │   └── lib/                  # Shared utilities
│   ├── prisma/                   # Database schema & migrations
│   └── tests/                    # Unit, integration, component, E2E tests
│
├── docs/
│   ├── planning-artifacts/       # BMAD Phase 1-2 outputs
│   │   ├── briefs/               # Product brief
│   │   ├── prds/                 # Product requirements document
│   │   └── architecture/         # Architecture decision document
│   ├── implementation-artifacts/ # BMAD Phase 3 outputs
│   │   ├── epics/                # Epic breakdown
│   │   └── stories/              # Individual story specs
│   └── qa/                       # Accessibility & security reviews
│
├── .agents/                      # BMAD agent skills
├── _bmad/                        # BMAD configuration
├── docker-compose.yml            # Container orchestration
└── README.md                     # This file
```

## BMAD Artifacts

This project was built using the BMAD Framework with the following artifacts:

### Planning Phase

| Artifact | Description | Path |
|----------|-------------|------|
| Product Brief | Executive summary, problem/solution, success criteria | [`docs/planning-artifacts/briefs/brief-todo-app-2026-05-20/`](docs/planning-artifacts/briefs/brief-todo-app-2026-05-20/brief.md) |
| PRD | Detailed requirements, user journeys, acceptance criteria | [`docs/planning-artifacts/prds/prd-todo-app-2026-05-20/`](docs/planning-artifacts/prds/prd-todo-app-2026-05-20/prd.md) |
| Architecture | System design, component diagrams, technology decisions | [`docs/planning-artifacts/architecture/architecture-todo-app-2026-05-20/`](docs/planning-artifacts/architecture/architecture-todo-app-2026-05-20/architecture.md) |

### Implementation Phase

| Artifact | Description | Path |
|----------|-------------|------|
| Epics | High-level feature breakdown (3 epics, 9 stories) | [`docs/implementation-artifacts/epics/`](docs/implementation-artifacts/epics/epics-todo-app-2026-05-20/epics.md) |
| Stories | Individual story specs with tasks and test strategies | [`docs/implementation-artifacts/stories/`](docs/implementation-artifacts/stories/) |

### QA Phase

| Artifact | Description | Path |
|----------|-------------|------|
| Accessibility Report | WCAG AA compliance audit with axe-core | [`docs/qa/accessibility-report.md`](docs/qa/accessibility-report.md) |
| Security Review | Vulnerability assessment and mitigations | [`docs/qa/security-review.md`](docs/qa/security-review.md) |

## Epic Summary

| Epic | Goal | Stories |
|------|------|---------|
| **E1: Foundation** | Project scaffold, Prisma + SQLite, health check | 1.1, 1.2, 1.3 |
| **E2: Todo Application** | CRUD UI with optimistic updates, all states | 2.1, 2.2, 2.3, 2.4, 2.5 |
| **E3: Production-Ready** | Docker, accessibility audit, security review | 3.1, 3.2 |

## Running Tests

### In Docker (recommended)

```bash
docker compose --profile test up --abort-on-container-exit --build
```

### Locally

```bash
cd web
pnpm install
pnpm test          # Unit + integration tests (89 tests)
pnpm test:e2e      # E2E tests (16 tests)
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check with DB round-trip |
| GET | `/api/todos` | List all todos (ordered by createdAt DESC) |
| POST | `/api/todos` | Create a todo |
| PATCH | `/api/todos/:id` | Update a todo (toggle completion) |
| DELETE | `/api/todos/:id` | Delete a todo |

## Features Implemented

- **Create todos** — Type and press Enter or click Add
- **Complete todos** — Click checkbox to toggle, with visual distinction (strikethrough + dimmed)
- **Delete todos** — Click delete button to remove
- **Persistence** — Data survives page refresh and container restart
- **Optimistic UI** — Instant feedback before server confirmation
- **Empty/Loading/Error states** — Polished user experience
- **Responsive design** — Works on desktop and mobile
- **Accessibility** — WCAG AA compliant, keyboard navigable
- **Containerized** — Single `docker compose up` deployment

## Success Metrics Achieved

- [x] All 4 core actions work without onboarding (create, view, complete, delete)
- [x] Works on desktop and mobile widths
- [x] Data persists across refreshes
- [x] `docker compose up` produces healthy stack
- [x] Test coverage ≥70% (89 unit/integration + 16 E2E tests)
- [x] Zero critical WCAG AA violations
- [x] Security review documented

## License

Training artifact — not intended for production use.
