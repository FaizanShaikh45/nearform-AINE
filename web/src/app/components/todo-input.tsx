"use client";

import { useRef, useState } from "react";
import { TodoTitleSchema } from "@/lib/validators";

interface TodoInputProps {
  onSubmit: (title: string) => void;
  disabled?: boolean;
}

export function TodoInput({ onSubmit, disabled }: TodoInputProps) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);

    const result = TodoTitleSchema.safeParse(title);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Invalid title");
      return;
    }

    onSubmit(result.data);
    setTitle("");
    setError(null);
    setTouched(false);
    inputRef.current?.focus();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    if (touched) {
      const result = TodoTitleSchema.safeParse(e.target.value);
      setError(result.success ? null : result.error.issues[0]?.message ?? "Invalid title");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className="flex gap-2">
        <div className="flex-1">
          <input
            ref={inputRef}
            type="text"
            value={title}
            onChange={handleChange}
            disabled={disabled}
            placeholder="What needs doing?"
            aria-label="New todo title"
            aria-invalid={touched && !!error}
            aria-describedby={error ? "todo-input-error" : undefined}
            className={`w-full px-4 py-3 border rounded-lg bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 transition-colors ${
              touched && error
                ? "border-red-500 focus-visible:ring-red-500"
                : "border-gray-300"
            }`}
            autoFocus
          />
        </div>
        <button
          type="submit"
          disabled={disabled}
          aria-label="Add todo"
          className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Add
        </button>
      </div>
      {touched && error && (
        <p
          id="todo-input-error"
          role="alert"
          className="mt-2 text-sm text-red-600"
        >
          {error}
        </p>
      )}
    </form>
  );
}
