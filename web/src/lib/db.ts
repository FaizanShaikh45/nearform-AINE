/**
 * Prisma client singleton.
 *
 * In dev Next.js hot-reloads server modules and would otherwise create a new
 * Prisma client on every reload, eventually exhausting connection pools.
 * The global cache pattern below is the standard Prisma + Next.js recipe.
 */
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "production" ? ["error"] : ["error", "warn"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
