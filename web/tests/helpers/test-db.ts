/**
 * Per-file isolated SQLite test database helper.
 *
 * Each call returns a fresh PrismaClient bound to its own SQLite file,
 * with the schema applied via `prisma migrate deploy`. Files live under
 * `web/.test-dbs/` and are deleted on `teardown()`.
 *
 * Architecture §9: per-test-file isolation prevents cross-test contamination
 * without the complexity of in-memory mocking.
 */
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const DB_DIR = path.resolve(__dirname, "..", "..", ".test-dbs");

export interface TestDb {
  prisma: PrismaClient;
  dbFile: string;
  teardown: () => Promise<void>;
}

export async function createTestDb(): Promise<TestDb> {
  if (!existsSync(DB_DIR)) {
    mkdirSync(DB_DIR, { recursive: true });
  }

  const dbFile = path.join(DB_DIR, `test-${randomUUID()}.db`);
  const databaseUrl = `file:${dbFile}`;

  execSync("npx prisma migrate deploy", {
    cwd: path.resolve(__dirname, "..", ".."),
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: "ignore",
  });

  const prisma = new PrismaClient({
    datasources: { db: { url: databaseUrl } },
    log: ["error"],
  });

  return {
    prisma,
    dbFile,
    async teardown() {
      await prisma.$disconnect();
      for (const suffix of ["", "-journal", "-wal", "-shm"]) {
        const file = dbFile + suffix;
        if (existsSync(file)) {
          rmSync(file, { force: true });
        }
      }
    },
  };
}
