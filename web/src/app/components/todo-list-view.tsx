"use client";

import { useOptimistic, useState, useTransition } from "react";
import type { TodoDto } from "@/lib/types";
import { TodoItem } from "./todo-item";
import { TodoInput } from "./todo-input";
import { LoadingState } from "./loading-state";
import { EmptyState } from "./empty-state";
import { ErrorState } from "./error-state";

interface TodoListViewProps {
  initial: TodoDto[];
}

type OptimisticAction =
  | { type: "add"; todo: TodoDto }
  | { type: "toggle"; id: string; completed: boolean }
  | { type: "delete"; id: string }
  | { type: "revert-add"; tempId: string }
  | { type: "revert-toggle"; id: string; completed: boolean }
  | { type: "revert-delete"; todo: TodoDto; index: number };

function optimisticReducer(
  state: TodoDto[],
  action: OptimisticAction,
): TodoDto[] {
  switch (action.type) {
    case "add":
      return [action.todo, ...state];
    case "toggle":
      return state.map((t) =>
        t.id === action.id ? { ...t, completed: action.completed } : t,
      );
    case "delete":
      return state.filter((t) => t.id !== action.id);
    case "revert-add":
      return state.filter((t) => t.id !== action.tempId);
    case "revert-toggle":
      return state.map((t) =>
        t.id === action.id ? { ...t, completed: action.completed } : t,
      );
    case "revert-delete":
      const newState = [...state];
      newState.splice(action.index, 0, action.todo);
      return newState;
    default:
      return state;
  }
}

export function TodoListView({ initial }: TodoListViewProps) {
  const [todos, setTodos] = useState<TodoDto[]>(initial);
  const [optimisticTodos, addOptimistic] = useOptimistic(todos, optimisticReducer);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchTodos = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/todos");
      if (!res.ok) {
        throw new Error("Failed to fetch todos");
      }
      const data = await res.json();
      setTodos(data.data);
    } catch {
      setError("Failed to load todos");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (title: string) => {
    const tempId = `tmp-${Date.now()}`;
    const tempTodo: TodoDto = {
      id: tempId,
      title,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    startTransition(() => {
      addOptimistic({ type: "add", todo: tempTodo });
    });

    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });

      if (!res.ok) {
        throw new Error("Failed to create todo");
      }

      const { data } = await res.json();
      setTodos((prev) => [data, ...prev.filter((t) => t.id !== tempId)]);
    } catch {
      setTodos((prev) => prev.filter((t) => t.id !== tempId));
      setError("Failed to create todo");
    }
  };

  const handleToggle = async (id: string, completed: boolean) => {
    const originalCompleted = optimisticTodos.find((t) => t.id === id)?.completed ?? !completed;

    startTransition(() => {
      addOptimistic({ type: "toggle", id, completed });
    });

    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      });

      if (!res.ok) {
        throw new Error("Failed to update todo");
      }

      const { data } = await res.json();
      setTodos((prev) => prev.map((t) => (t.id === id ? data : t)));
    } catch {
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: originalCompleted } : t)),
      );
      setError("Failed to update todo");
    }
  };

  const handleDelete = async (id: string) => {
    const todoIndex = optimisticTodos.findIndex((t) => t.id === id);
    const deletedTodo = optimisticTodos[todoIndex];

    if (!deletedTodo) return;

    startTransition(() => {
      addOptimistic({ type: "delete", id });
    });

    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete todo");
      }

      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch {
      setTodos((prev) => {
        const newTodos = [...prev];
        if (!newTodos.find((t) => t.id === id)) {
          newTodos.splice(todoIndex, 0, deletedTodo);
        }
        return newTodos;
      });
      setError("Failed to delete todo");
    }
  };

  // Clear error after 4 seconds
  if (error) {
    setTimeout(() => setError(null), 4000);
  }

  // Determine which state to render
  if (isLoading) {
    return (
      <div>
        <TodoInput onSubmit={handleCreate} disabled />
        <LoadingState />
      </div>
    );
  }

  if (error && optimisticTodos.length === 0) {
    return (
      <div>
        <TodoInput onSubmit={handleCreate} />
        <ErrorState message={error} onRetry={fetchTodos} />
      </div>
    );
  }

  return (
    <div>
      <TodoInput onSubmit={handleCreate} disabled={isPending} />
      
      {error && (
        <div
          role="alert"
          className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm"
        >
          {error}
        </div>
      )}

      {optimisticTodos.length === 0 ? (
        <EmptyState />
      ) : (
        <ul data-testid="todo-list" className="space-y-3">
          {optimisticTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
