import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { createTodoRepository, type TodoRepository } from "../../src/lib/todos";
import { NotFoundError } from "../../src/lib/errors";
import { createTestDb, type TestDb } from "../helpers/test-db";

describe("todos repository", () => {
  let db: TestDb;
  let prisma: PrismaClient;
  let repo: TodoRepository;

  beforeAll(async () => {
    db = await createTestDb();
    prisma = db.prisma;
    repo = createTodoRepository(prisma);
  }, 30_000);

  afterAll(async () => {
    await db.teardown();
  });

  beforeEach(async () => {
    await prisma.todo.deleteMany();
  });

  describe("createTodo", () => {
    it("persists a todo with defaults", async () => {
      const created = await repo.createTodo({ title: "Buy milk" });
      expect(created.id).toMatch(/.+/);
      expect(created.title).toBe("Buy milk");
      expect(created.completed).toBe(false);
      expect(created.createdAt).toBeInstanceOf(Date);
      expect(created.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe("listTodos", () => {
    it("returns an empty array when there are no todos", async () => {
      const todos = await repo.listTodos();
      expect(todos).toEqual([]);
    });

    it("returns todos ordered by createdAt DESC", async () => {
      const a = await repo.createTodo({ title: "first" });
      await new Promise((r) => setTimeout(r, 10));
      const b = await repo.createTodo({ title: "second" });
      await new Promise((r) => setTimeout(r, 10));
      const c = await repo.createTodo({ title: "third" });

      const todos = await repo.listTodos();
      expect(todos.map((t) => t.id)).toEqual([c.id, b.id, a.id]);
    });
  });

  describe("updateTodo", () => {
    it("updates completed and bumps updatedAt", async () => {
      const created = await repo.createTodo({ title: "Buy milk" });
      await new Promise((r) => setTimeout(r, 10));
      const updated = await repo.updateTodo(created.id, { completed: true });
      expect(updated.completed).toBe(true);
      expect(updated.title).toBe("Buy milk");
      expect(updated.updatedAt.getTime()).toBeGreaterThan(
        created.updatedAt.getTime(),
      );
    });

    it("updates the title", async () => {
      const created = await repo.createTodo({ title: "Buy milk" });
      const updated = await repo.updateTodo(created.id, {
        title: "Buy oat milk",
      });
      expect(updated.title).toBe("Buy oat milk");
    });

    it("throws NotFoundError when the id does not exist", async () => {
      await expect(
        repo.updateTodo("does-not-exist", { completed: true }),
      ).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe("deleteTodo", () => {
    it("removes the todo", async () => {
      const created = await repo.createTodo({ title: "Buy milk" });
      await repo.deleteTodo(created.id);
      const todos = await repo.listTodos();
      expect(todos).toEqual([]);
    });

    it("throws NotFoundError when the id does not exist", async () => {
      await expect(repo.deleteTodo("does-not-exist")).rejects.toBeInstanceOf(
        NotFoundError,
      );
    });

    it("throws NotFoundError on second delete of the same id", async () => {
      const created = await repo.createTodo({ title: "Buy milk" });
      await repo.deleteTodo(created.id);
      await expect(repo.deleteTodo(created.id)).rejects.toBeInstanceOf(
        NotFoundError,
      );
    });
  });
});
