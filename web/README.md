# Todo App

A full-stack personal task management application built with Next.js 16, Prisma, and SQLite.

## Features

- Create, complete, and delete todos
- Optimistic UI updates for instant feedback
- Accessible (WCAG AA compliant)
- Containerized with Docker

## Quick Start

### Development

```bash
# Install dependencies
pnpm install

# Set up database
cp .env.example .env
pnpm exec prisma migrate dev

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Testing

```bash
# Unit and integration tests
pnpm test

# E2E tests (requires Playwright browsers)
pnpm exec playwright install chromium
pnpm test:e2e
```

## Docker Deployment

### Production

Build and run the containerized application:

```bash
# From the workspace root (parent of web/)
docker compose up --build
```

The app will be available at [http://localhost:3000](http://localhost:3000).

To verify the container is healthy:

```bash
curl http://localhost:3000/api/health
docker compose ps  # Should show "healthy" status
```

### Data Persistence

Todos are stored in a Docker volume (`todo-data`). Data persists across container restarts:

```bash
# Stop and restart — data is preserved
docker compose down
docker compose up

# To completely reset (removes all data)
docker compose down -v
```

### Running Tests in Docker

```bash
docker compose --profile test up --abort-on-container-exit --build
```

## Project Structure

```
web/
├── src/
│   ├── app/
│   │   ├── api/          # API routes (health, todos)
│   │   ├── components/   # React components
│   │   └── page.tsx      # Home page
│   └── lib/              # Shared utilities
├── prisma/               # Database schema and migrations
├── tests/
│   ├── unit/             # Unit tests
│   ├── integration/      # API integration tests
│   ├── components/       # Component tests
│   └── e2e/              # Playwright E2E tests
└── Dockerfile            # Production container
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check with DB round-trip |
| GET | `/api/todos` | List all todos |
| POST | `/api/todos` | Create a todo |
| PATCH | `/api/todos/:id` | Update a todo |
| DELETE | `/api/todos/:id` | Delete a todo |

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | SQLite database path | `file:./dev.db` |
| `APP_URL` | Application URL (for CSRF) | `http://localhost:3000` |
| `NODE_ENV` | Environment mode | `development` |

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: SQLite via Prisma ORM
- **Styling**: Tailwind CSS
- **Testing**: Vitest, Playwright, Testing Library
- **Package Manager**: pnpm
- **Container**: Docker with Alpine Linux
