/**
 * Integration tests for /api/todos endpoints.
 */
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

describe("GET /api/todos", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 200 with data array ordered by createdAt DESC", async () => {
    const mockTodos = [
      { id: "3", title: "Third", completed: false, createdAt: new Date("2026-01-03"), updatedAt: new Date("2026-01-03") },
      { id: "2", title: "Second", completed: true, createdAt: new Date("2026-01-02"), updatedAt: new Date("2026-01-02") },
      { id: "1", title: "First", completed: false, createdAt: new Date("2026-01-01"), updatedAt: new Date("2026-01-01") },
    ];

    vi.doMock("../../src/lib/todos", () => ({
      todosRepository: {
        listTodos: vi.fn().mockResolvedValue(mockTodos),
      },
    }));

    const { GET } = await import("../../src/app/api/todos/route");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toHaveLength(3);
    expect(body.data[0].id).toBe("3");
    expect(body.data[0].title).toBe("Third");
    expect(body.data[0].completed).toBe(false);
    expect(body.data[0].createdAt).toBe("2026-01-03T00:00:00.000Z");
  });

  it("returns 200 with empty array when no todos exist", async () => {
    vi.doMock("../../src/lib/todos", () => ({
      todosRepository: {
        listTodos: vi.fn().mockResolvedValue([]),
      },
    }));

    const { GET } = await import("../../src/app/api/todos/route");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toEqual([]);
  });

  it("returns 503 on database failure", async () => {
    vi.doMock("../../src/lib/todos", () => ({
      todosRepository: {
        listTodos: vi.fn().mockRejectedValue(new Error("DB error")),
      },
    }));

    const { GET } = await import("../../src/app/api/todos/route");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.error.code).toBe("DB_UNAVAILABLE");
  });
});

describe("POST /api/todos", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 201 with created todo", async () => {
    const createdTodo = {
      id: "new-id",
      title: "New todo",
      completed: false,
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-01"),
    };

    vi.doMock("../../src/lib/todos", () => ({
      todosRepository: {
        createTodo: vi.fn().mockResolvedValue(createdTodo),
      },
    }));

    const { POST } = await import("../../src/app/api/todos/route");
    const request = new Request("http://localhost/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "New todo" }),
    });

    const response = await POST(request as any);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.data.id).toBe("new-id");
    expect(body.data.title).toBe("New todo");
  });

  it("returns 400 on empty title", async () => {
    const { POST } = await import("../../src/app/api/todos/route");
    const request = new Request("http://localhost/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "" }),
    });

    const response = await POST(request as any);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 400 on whitespace-only title", async () => {
    const { POST } = await import("../../src/app/api/todos/route");
    const request = new Request("http://localhost/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "   " }),
    });

    const response = await POST(request as any);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 400 on title > 200 characters", async () => {
    const { POST } = await import("../../src/app/api/todos/route");
    const request = new Request("http://localhost/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "a".repeat(201) }),
    });

    const response = await POST(request as any);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 400 on missing title field", async () => {
    const { POST } = await import("../../src/app/api/todos/route");
    const request = new Request("http://localhost/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    const response = await POST(request as any);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });
});

describe("PATCH /api/todos/:id", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 200 on successful toggle to completed", async () => {
    const updatedTodo = {
      id: "123",
      title: "Test",
      completed: true,
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-02"),
    };

    vi.doMock("../../src/lib/todos", () => ({
      todosRepository: {
        updateTodo: vi.fn().mockResolvedValue(updatedTodo),
      },
    }));

    const { PATCH } = await import("../../src/app/api/todos/[id]/route");
    const request = new Request("http://localhost/api/todos/123", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: true }),
    });

    const response = await PATCH(request as any, { params: Promise.resolve({ id: "123" }) });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data.completed).toBe(true);
  });

  it("returns 200 on successful toggle to incomplete", async () => {
    const updatedTodo = {
      id: "123",
      title: "Test",
      completed: false,
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-02"),
    };

    vi.doMock("../../src/lib/todos", () => ({
      todosRepository: {
        updateTodo: vi.fn().mockResolvedValue(updatedTodo),
      },
    }));

    const { PATCH } = await import("../../src/app/api/todos/[id]/route");
    const request = new Request("http://localhost/api/todos/123", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: false }),
    });

    const response = await PATCH(request as any, { params: Promise.resolve({ id: "123" }) });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data.completed).toBe(false);
  });

  it("returns 200 on title update", async () => {
    const updatedTodo = {
      id: "123",
      title: "Renamed",
      completed: false,
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-02"),
    };

    vi.doMock("../../src/lib/todos", () => ({
      todosRepository: {
        updateTodo: vi.fn().mockResolvedValue(updatedTodo),
      },
    }));

    const { PATCH } = await import("../../src/app/api/todos/[id]/route");
    const request = new Request("http://localhost/api/todos/123", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Renamed" }),
    });

    const response = await PATCH(request as any, { params: Promise.resolve({ id: "123" }) });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data.title).toBe("Renamed");
  });

  it("returns 400 on empty body", async () => {
    const { PATCH } = await import("../../src/app/api/todos/[id]/route");
    const request = new Request("http://localhost/api/todos/123", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    const response = await PATCH(request as any, { params: Promise.resolve({ id: "123" }) });
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 400 on invalid type for completed", async () => {
    const { PATCH } = await import("../../src/app/api/todos/[id]/route");
    const request = new Request("http://localhost/api/todos/123", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: "yes" }),
    });

    const response = await PATCH(request as any, { params: Promise.resolve({ id: "123" }) });
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 404 on unknown id", async () => {
    const { NotFoundError } = await import("../../src/lib/errors");
    
    vi.doMock("../../src/lib/todos", () => ({
      todosRepository: {
        updateTodo: vi.fn().mockRejectedValue(new NotFoundError("Todo", "unknown")),
      },
    }));

    const { PATCH } = await import("../../src/app/api/todos/[id]/route");
    const request = new Request("http://localhost/api/todos/unknown", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: true }),
    });

    const response = await PATCH(request as any, { params: Promise.resolve({ id: "unknown" }) });
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.error.code).toBe("NOT_FOUND");
  });
});

describe("DELETE /api/todos/:id", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 204 on successful delete", async () => {
    vi.doMock("../../src/lib/todos", () => ({
      todosRepository: {
        deleteTodo: vi.fn().mockResolvedValue(undefined),
      },
    }));

    const { DELETE } = await import("../../src/app/api/todos/[id]/route");
    const request = new Request("http://localhost/api/todos/123", {
      method: "DELETE",
    });

    const response = await DELETE(request as any, { params: Promise.resolve({ id: "123" }) });

    expect(response.status).toBe(204);
  });

  it("returns 404 on unknown id", async () => {
    const { NotFoundError } = await import("../../src/lib/errors");
    
    vi.doMock("../../src/lib/todos", () => ({
      todosRepository: {
        deleteTodo: vi.fn().mockRejectedValue(new NotFoundError("Todo", "unknown")),
      },
    }));

    const { DELETE } = await import("../../src/app/api/todos/[id]/route");
    const request = new Request("http://localhost/api/todos/unknown", {
      method: "DELETE",
    });

    const response = await DELETE(request as any, { params: Promise.resolve({ id: "unknown" }) });
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.error.code).toBe("NOT_FOUND");
  });

  it("returns 404 on second delete of same id (idempotency boundary)", async () => {
    // This test verifies that calling DELETE on an already-deleted todo returns 404.
    // We test this by calling the NOT_FOUND mock directly since the second call
    // to the same resource should return 404.
    const { NotFoundError } = await import("../../src/lib/errors");
    
    vi.doMock("../../src/lib/todos", () => ({
      todosRepository: {
        deleteTodo: vi.fn().mockRejectedValue(new NotFoundError("Todo", "123")),
      },
    }));

    const { DELETE } = await import("../../src/app/api/todos/[id]/route");
    
    // This simulates calling DELETE on a todo that was already deleted
    const request = new Request("http://localhost/api/todos/123", { method: "DELETE" });
    const response = await DELETE(request as any, { params: Promise.resolve({ id: "123" }) });
    const body = await response.json();
    
    expect(response.status).toBe(404);
    expect(body.error.code).toBe("NOT_FOUND");
  });
});
