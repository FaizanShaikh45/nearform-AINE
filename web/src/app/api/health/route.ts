/**
 * Health check endpoint.
 *
 * Per PRD FR-9 and architecture §8, Docker's HEALTHCHECK curls this endpoint
 * to determine container health. The check verifies a database round-trip,
 * not just process liveness.
 */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import packageJson from "../../../../package.json";

const version = packageJson.version;

interface HealthResponse {
  status: "ok" | "error";
  version?: string;
  db: string;
}

export async function GET(): Promise<NextResponse<HealthResponse>> {
  const headers = { "Cache-Control": "no-store" };

  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json(
      { status: "ok", version, db: "ok" },
      { status: 200, headers },
    );
  } catch (err) {
    const dbError =
      err instanceof Error && "code" in err
        ? String((err as { code: unknown }).code)
        : "db_unavailable";

    console.error("[HEALTH] DB_UNAVAILABLE:", dbError);

    return NextResponse.json(
      { status: "error", db: dbError },
      { status: 503, headers },
    );
  }
}
