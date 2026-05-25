# Multi-stage Dockerfile for the Todo App
# See story-3-1-docker-compose.md for requirements

# ─────────────────────────────────────────────────────────────────────────────
# Stage 1: deps — install production dependencies
# ─────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS deps
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@9 --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

# ─────────────────────────────────────────────────────────────────────────────
# Stage 2: build — generate Prisma client and build Next.js
# ─────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS build
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@9 --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts

COPY . .

# Generate Prisma client (after schema is copied)
RUN pnpm exec prisma generate

# Build Next.js (standalone output)
RUN pnpm run build

# ─────────────────────────────────────────────────────────────────────────────
# Stage 3: runner — production runtime
# ─────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Install su-exec for dropping privileges and sqlite3 for DB init
RUN apk add --no-cache su-exec sqlite

# Create unprivileged user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy standalone build output
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

# Copy Prisma schema and migrations for runtime migrate deploy
COPY --from=build /app/prisma ./prisma

# Copy generated Prisma client from pnpm structure
RUN mkdir -p ./node_modules/.prisma ./node_modules/@prisma
COPY --from=build /app/node_modules/.pnpm/@prisma+client@*/node_modules/.prisma/client ./node_modules/.prisma/client
COPY --from=build /app/node_modules/.pnpm/@prisma+client@*/node_modules/@prisma/client ./node_modules/@prisma/client

# Copy entrypoint script
COPY scripts/docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# Create data directory for SQLite volume
RUN mkdir -p /data && chown nextjs:nodejs /data

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/health || exit 1

ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["node", "server.js"]
