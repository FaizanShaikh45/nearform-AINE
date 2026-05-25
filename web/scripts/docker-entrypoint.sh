#!/bin/sh
set -e

# Ensure /data directory has correct ownership for SQLite database
# This runs as root initially, then drops to nextjs user
if [ -d /data ]; then
  chown -R nextjs:nodejs /data
fi

# Initialize SQLite database with schema if it doesn't exist
DB_PATH="/data/todo.db"
if [ ! -f "$DB_PATH" ]; then
  echo "Initializing database..."
  su-exec nextjs sqlite3 "$DB_PATH" < /app/prisma/init.sql
  echo "Database initialized."
fi

# Start the Next.js server as the nextjs user
echo "Starting Next.js server..."
exec su-exec nextjs "$@"
