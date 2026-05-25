/**
 * Todo repository.
 *
 * Thin wrapper around Prisma that exposes only the operations the application
 * needs. Routes call into this module; routes never touch Prisma directly.
 *
 * Per architecture.md §4 (storage decision) and §7 (error model): callers
 * receive native `Date` fields and typed errors (`NotFoundError`).
 */
import { Prisma, type PrismaClient } from "@prisma/client";
import { prisma as defaultPrisma } from "./db";
import { NotFoundError } from "./errors";
import type { TodoRow } from "./types";

export interface CreateTodoInput {
  title: string;
}

export interface UpdateTodoInput {
  title?: string;
  completed?: boolean;
}

export interface TodoRepository {
  listTodos(): Promise<TodoRow[]>;
  createTodo(input: CreateTodoInput): Promise<TodoRow>;
  updateTodo(id: string, patch: UpdateTodoInput): Promise<TodoRow>;
  deleteTodo(id: string): Promise<void>;
}

export function createTodoRepository(
  client: PrismaClient = defaultPrisma,
): TodoRepository {
  return {
    async listTodos() {
      return client.todo.findMany({ orderBy: { createdAt: "desc" } });
    },

    async createTodo({ title }) {
      return client.todo.create({ data: { title } });
    },

    async updateTodo(id, patch) {
      try {
        return await client.todo.update({ where: { id }, data: patch });
      } catch (err) {
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === "P2025"
        ) {
          throw new NotFoundError("Todo", id);
        }
        throw err;
      }
    },

    async deleteTodo(id) {
      try {
        await client.todo.delete({ where: { id } });
      } catch (err) {
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === "P2025"
        ) {
          throw new NotFoundError("Todo", id);
        }
        throw err;
      }
    },
  };
}

export const todosRepository: TodoRepository = createTodoRepository();
