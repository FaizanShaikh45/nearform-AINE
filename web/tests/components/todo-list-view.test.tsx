import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TodoListView } from "../../src/app/components/todo-list-view";
import type { TodoDto } from "../../src/lib/types";

const mockTodos: TodoDto[] = [
  {
    id: "1",
    title: "First todo",
    completed: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "2",
    title: "Second todo",
    completed: true,
    createdAt: "2026-01-02T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
];

describe("TodoListView", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("initial render", () => {
    it("renders empty state when initial list is empty", () => {
      render(<TodoListView initial={[]} />);
      
      expect(screen.getByTestId("empty-state")).toBeInTheDocument();
      expect(screen.getByText("Nothing to do. Add your first task above.")).toBeInTheDocument();
    });

    it("renders populated list when initial todos provided", () => {
      render(<TodoListView initial={mockTodos} />);
      
      expect(screen.getByTestId("todo-list")).toBeInTheDocument();
      expect(screen.getByText("First todo")).toBeInTheDocument();
      expect(screen.getByText("Second todo")).toBeInTheDocument();
    });

    it("renders todo input form", () => {
      render(<TodoListView initial={[]} />);
      
      expect(screen.getByPlaceholderText("What needs doing?")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /add/i })).toBeInTheDocument();
    });

    it("shows correct count of todos", () => {
      render(<TodoListView initial={mockTodos} />);
      
      const items = screen.getAllByTestId("todo-item");
      expect(items).toHaveLength(2);
    });
  });

  describe("visual distinction", () => {
    it("shows completed todo with checked checkbox", () => {
      render(<TodoListView initial={mockTodos} />);
      
      const checkboxes = screen.getAllByRole("checkbox");
      // First todo is not completed
      expect(checkboxes[0]).not.toBeChecked();
      // Second todo is completed
      expect(checkboxes[1]).toBeChecked();
    });

    it("shows completed todo with line-through styling", () => {
      render(<TodoListView initial={mockTodos} />);
      
      const completedText = screen.getByText("Second todo");
      expect(completedText).toHaveClass("line-through");
    });

    it("shows active todo without line-through styling", () => {
      render(<TodoListView initial={mockTodos} />);
      
      const activeText = screen.getByText("First todo");
      expect(activeText).not.toHaveClass("line-through");
    });
  });

  describe("create todo", () => {
    it("calls fetch with POST when adding a todo", async () => {
      const user = userEvent.setup();
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          data: {
            id: "new-id",
            title: "New todo",
            completed: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        }),
      });
      vi.stubGlobal("fetch", mockFetch);

      render(<TodoListView initial={[]} />);
      
      await user.type(screen.getByPlaceholderText("What needs doing?"), "New todo");
      await user.click(screen.getByRole("button", { name: /add/i }));

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          "/api/todos",
          expect.objectContaining({
            method: "POST",
            body: JSON.stringify({ title: "New todo" }),
          })
        );
      });
    });

    it("shows new todo after creation", async () => {
      const user = userEvent.setup();
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          data: {
            id: "new-id",
            title: "New todo",
            completed: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        }),
      });
      vi.stubGlobal("fetch", mockFetch);

      render(<TodoListView initial={[]} />);
      
      await user.type(screen.getByPlaceholderText("What needs doing?"), "New todo");
      await user.click(screen.getByRole("button", { name: /add/i }));

      // Should appear after API call completes
      await waitFor(() => {
        expect(screen.getByText("New todo")).toBeInTheDocument();
      });
    });
  });

  describe("toggle todo", () => {
    it("calls fetch with PATCH when toggling a todo", async () => {
      const user = userEvent.setup();
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          data: { ...mockTodos[0], completed: true },
        }),
      });
      vi.stubGlobal("fetch", mockFetch);

      render(<TodoListView initial={mockTodos} />);
      
      const checkbox = screen.getAllByRole("checkbox")[0];
      await user.click(checkbox);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          "/api/todos/1",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ completed: true }),
          })
        );
      });
    });
  });

  describe("delete todo", () => {
    it("calls fetch with DELETE when deleting a todo", async () => {
      const user = userEvent.setup();
      const mockFetch = vi.fn().mockResolvedValue({ ok: true });
      vi.stubGlobal("fetch", mockFetch);

      render(<TodoListView initial={mockTodos} />);
      
      const deleteButton = screen.getByRole("button", { name: "Delete First todo" });
      await user.click(deleteButton);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          "/api/todos/1",
          expect.objectContaining({ method: "DELETE" })
        );
      });
    });

    it("removes todo after deletion", async () => {
      const user = userEvent.setup();
      const mockFetch = vi.fn().mockResolvedValue({ ok: true });
      vi.stubGlobal("fetch", mockFetch);

      render(<TodoListView initial={mockTodos} />);
      
      expect(screen.getByText("First todo")).toBeInTheDocument();
      
      const deleteButton = screen.getByRole("button", { name: "Delete First todo" });
      await user.click(deleteButton);

      // Should be removed after API call
      await waitFor(() => {
        expect(screen.queryByText("First todo")).not.toBeInTheDocument();
      });
    });
  });

  describe("error handling", () => {
    it("shows error message when create fails", async () => {
      const user = userEvent.setup();
      const mockFetch = vi.fn().mockResolvedValue({ ok: false });
      vi.stubGlobal("fetch", mockFetch);

      render(<TodoListView initial={[]} />);
      
      await user.type(screen.getByPlaceholderText("What needs doing?"), "New todo");
      await user.click(screen.getByRole("button", { name: /add/i }));

      await waitFor(() => {
        expect(screen.getByText("Failed to create todo")).toBeInTheDocument();
      });
    });
  });
});
