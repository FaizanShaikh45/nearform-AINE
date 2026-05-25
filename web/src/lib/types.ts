/**
 * Shared types between server and client.
 *
 * The wire format for a Todo serialises `Date` fields to ISO strings.
 * Server-side, repository functions return native `Date` instances.
 */

export interface TodoRow {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TodoDto {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export function toTodoDto(row: TodoRow): TodoDto {
  return {
    id: row.id,
    title: row.title,
    completed: row.completed,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
