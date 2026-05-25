import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TodoItem } from "../../src/app/components/todo-item";
import type { TodoDto } from "../../src/lib/types";

const mockActiveTodo: TodoDto = {
  id: "1",
  title: "Buy milk",
  completed: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const mockCompleteTodo: TodoDto = {
  id: "2",
  title: "Call landlord",
  completed: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("TodoItem", () => {
  describe("rendering", () => {
    it("renders the todo title", () => {
      render(<TodoItem todo={mockActiveTodo} />);
      
      expect(screen.getByText("Buy milk")).toBeInTheDocument();
    });

    it("renders unchecked checkbox for active todo", () => {
      render(<TodoItem todo={mockActiveTodo} />);
      
      const checkbox = screen.getByRole("checkbox");
      expect(checkbox).not.toBeChecked();
      expect(checkbox).toHaveAttribute("aria-checked", "false");
    });

    it("renders checked checkbox for complete todo", () => {
      render(<TodoItem todo={mockCompleteTodo} />);
      
      const checkbox = screen.getByRole("checkbox");
      expect(checkbox).toBeChecked();
      expect(checkbox).toHaveAttribute("aria-checked", "true");
    });

    it("has data-completed attribute reflecting state", () => {
      const { rerender } = render(<TodoItem todo={mockActiveTodo} />);
      
      expect(screen.getByTestId("todo-item")).toHaveAttribute("data-completed", "false");
      
      rerender(<TodoItem todo={mockCompleteTodo} />);
      
      expect(screen.getByTestId("todo-item")).toHaveAttribute("data-completed", "true");
    });

    it("applies line-through to complete todo title", () => {
      render(<TodoItem todo={mockCompleteTodo} />);
      
      const title = screen.getByText("Call landlord");
      expect(title).toHaveClass("line-through");
    });

    it("does not apply line-through to active todo title", () => {
      render(<TodoItem todo={mockActiveTodo} />);
      
      const title = screen.getByText("Buy milk");
      expect(title).not.toHaveClass("line-through");
    });
  });

  describe("checkbox interaction", () => {
    it("calls onToggle when checkbox is clicked", async () => {
      const user = userEvent.setup();
      const onToggle = vi.fn();
      
      render(<TodoItem todo={mockActiveTodo} onToggle={onToggle} />);
      
      await user.click(screen.getByRole("checkbox"));
      
      expect(onToggle).toHaveBeenCalledWith("1", true);
    });

    it("passes correct newCompleted value when toggling complete to active", async () => {
      const user = userEvent.setup();
      const onToggle = vi.fn();
      
      render(<TodoItem todo={mockCompleteTodo} onToggle={onToggle} />);
      
      await user.click(screen.getByRole("checkbox"));
      
      expect(onToggle).toHaveBeenCalledWith("2", false);
    });

    it("has correct aria-label for active todo", () => {
      render(<TodoItem todo={mockActiveTodo} />);
      
      expect(screen.getByRole("checkbox")).toHaveAttribute(
        "aria-label",
        "Mark Buy milk complete"
      );
    });

    it("has correct aria-label for complete todo", () => {
      render(<TodoItem todo={mockCompleteTodo} />);
      
      expect(screen.getByRole("checkbox")).toHaveAttribute(
        "aria-label",
        "Mark Call landlord active"
      );
    });
  });

  describe("delete button", () => {
    it("renders delete button with correct aria-label", () => {
      render(<TodoItem todo={mockActiveTodo} />);
      
      expect(
        screen.getByRole("button", { name: "Delete Buy milk" })
      ).toBeInTheDocument();
    });

    it("calls onDelete when delete button is clicked", async () => {
      const user = userEvent.setup();
      const onDelete = vi.fn();
      
      render(<TodoItem todo={mockActiveTodo} onDelete={onDelete} />);
      
      await user.click(screen.getByRole("button", { name: "Delete Buy milk" }));
      
      expect(onDelete).toHaveBeenCalledWith("1");
    });

    it("is keyboard accessible (activates on Enter)", async () => {
      const user = userEvent.setup();
      const onDelete = vi.fn();
      
      render(<TodoItem todo={mockActiveTodo} onDelete={onDelete} />);
      
      const deleteButton = screen.getByRole("button", { name: "Delete Buy milk" });
      deleteButton.focus();
      await user.keyboard("{Enter}");
      
      expect(onDelete).toHaveBeenCalledWith("1");
    });
  });
});
