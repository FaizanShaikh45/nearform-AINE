/**
 * Integration tests for GET /api/health.
 *
 * The happy path test calls the actual route handler against the dev database.
 * The failure path test mocks the prisma client to simulate DB unavailability.
 */
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import packageJson from "../../package.json";

describe("GET /api/health", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 200 with status ok, version, and db ok when database is healthy", async () => {
    const { GET } = await import("../../src/app/api/health/route");

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      status: "ok",
      version: packageJson.version,
      db: "ok",
    });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("returns 503 with status error when database query fails", async () => {
    // Mock the db module to simulate a failed query
    vi.doMock("../../src/lib/db", () => ({
      prisma: {
        $queryRaw: vi.fn().mockRejectedValue(
          Object.assign(new Error("Connection refused"), { code: "P1001" }),
        ),
      },
    }));

    const { GET } = await import("../../src/app/api/health/route");

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.status).toBe("error");
    expect(body.db).toBe("P1001");
    expect(body.version).toBeUndefined();
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("returns db_unavailable when error has no code", async () => {
    vi.doMock("../../src/lib/db", () => ({
      prisma: {
        $queryRaw: vi.fn().mockRejectedValue(new Error("Unknown error")),
      },
    }));

    const { GET } = await import("../../src/app/api/health/route");

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.status).toBe("error");
    expect(body.db).toBe("db_unavailable");
  });
});
