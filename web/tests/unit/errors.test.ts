import { describe, expect, it } from "vitest";
import {
  DbUnavailableError,
  NotFoundError,
  ValidationError,
  toHttpError,
} from "../../src/lib/errors";

describe("toHttpError", () => {
  it("maps ValidationError to HTTP 400 with the VALIDATION_ERROR envelope", () => {
    const err = new ValidationError("Title is required", [
      { path: "title", message: "Title is required" },
    ]);
    const http = toHttpError(err);
    expect(http.status).toBe(400);
    expect(http.body.error.code).toBe("VALIDATION_ERROR");
    expect(http.body.error.message).toBe("Title is required");
    expect(http.body.error.details).toEqual([
      { path: "title", message: "Title is required" },
    ]);
  });

  it("maps NotFoundError to HTTP 404 with the NOT_FOUND envelope", () => {
    const err = new NotFoundError("Todo", "abc123");
    const http = toHttpError(err);
    expect(http.status).toBe(404);
    expect(http.body.error.code).toBe("NOT_FOUND");
    expect(http.body.error.message).toBe("Todo abc123 not found");
    expect(http.body.error.details).toBeUndefined();
  });

  it("NotFoundError supports the no-id variant", () => {
    const err = new NotFoundError("Todo");
    expect(err.message).toBe("Todo not found");
  });

  it("maps DbUnavailableError to HTTP 503 with the DB_UNAVAILABLE envelope", () => {
    const err = new DbUnavailableError();
    const http = toHttpError(err);
    expect(http.status).toBe(503);
    expect(http.body.error.code).toBe("DB_UNAVAILABLE");
    expect(http.body.error.message).toBe("Database is unavailable");
  });

  it("maps DbUnavailableError with a custom message", () => {
    const err = new DbUnavailableError("connection refused");
    expect(toHttpError(err).body.error.message).toBe("connection refused");
  });

  it("maps any other thrown value to HTTP 500 INTERNAL_ERROR (Error instance)", () => {
    const http = toHttpError(new Error("kaboom"));
    expect(http.status).toBe(500);
    expect(http.body.error.code).toBe("INTERNAL_ERROR");
    expect(http.body.error.message).toBe("An unexpected error occurred");
  });

  it("maps any other thrown value to HTTP 500 INTERNAL_ERROR (non-Error)", () => {
    const http = toHttpError("a string was thrown");
    expect(http.status).toBe(500);
    expect(http.body.error.code).toBe("INTERNAL_ERROR");
  });
});
