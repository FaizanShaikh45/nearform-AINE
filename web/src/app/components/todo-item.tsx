"use client";

import type { TodoDto } from "@/lib/types";

interface TodoItemProps {
  todo: TodoDto;
  onToggle?: (id: string, completed: boolean) => void;
  onDelete?: (id: string) => void;
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  const isComplete = todo.completed;

  return (
    <li
      data-testid="todo-item"
      data-completed={isComplete}
      className={`flex items-center gap-3 p-4 bg-white rounded-lg shadow-sm border border-gray-200 transition-opacity ${
        isComplete ? "opacity-60" : ""
      }`}
    >
      <input
        type="checkbox"
        checked={isComplete}
        onChange={() => onToggle?.(todo.id, !isComplete)}
        aria-checked={isComplete}
        aria-label={isComplete ? `Mark ${todo.title} active` : `Mark ${todo.title} complete`}
        className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 focus-visible:ring-2 focus-visible:ring-offset-2 cursor-pointer"
      />
      <span
        className={`flex-1 text-gray-900 ${isComplete ? "line-through" : ""}`}
      >
        {todo.title}
      </span>
      <button
        type="button"
        onClick={() => onDelete?.(todo.id)}
        aria-label={`Delete ${todo.title}`}
        className="p-1.5 text-gray-400 hover:text-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 rounded transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-5 h-5"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
          />
        </svg>
      </button>
    </li>
  );
}
