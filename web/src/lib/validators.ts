/**
 * Zod schemas for Todo validation.
 *
 * Shared between Route Handlers (server-side, authoritative) and form inputs
 * (client-side, for UX). Same schema means same error messages and zero drift.
 *
 * Per architecture §6 (validation strategy).
 */
import { z } from "zod";

export const TodoTitleSchema = z
  .string()
  .trim()
  .min(1, "Title is required")
  .max(200, "Title must be 200 characters or fewer");

export const CreateTodoSchema = z.object({
  title: TodoTitleSchema,
});

export const UpdateTodoSchema = z
  .object({
    title: TodoTitleSchema.optional(),
    completed: z.boolean().optional(),
  })
  .refine((v) => v.title !== undefined || v.completed !== undefined, {
    message: "At least one field must be provided",
  });

export const TodoIdSchema = z.string().min(1, "Todo ID is required");

export type CreateTodoInput = z.infer<typeof CreateTodoSchema>;
export type UpdateTodoInput = z.infer<typeof UpdateTodoSchema>;
