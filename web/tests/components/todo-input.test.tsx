import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TodoInput } from "../../src/app/components/todo-input";

describe("TodoInput", () => {
  describe("rendering", () => {
    it("renders input with placeholder", () => {
      render(<TodoInput onSubmit={() => {}} />);
      
      expect(
        screen.getByPlaceholderText("What needs doing?")
      ).toBeInTheDocument();
    });

    it("renders Add button", () => {
      render(<TodoInput onSubmit={() => {}} />);
      
      expect(screen.getByRole("button", { name: /add/i })).toBeInTheDocument();
    });

    it("input has correct aria-label", () => {
      render(<TodoInput onSubmit={() => {}} />);
      
      expect(screen.getByLabelText("New todo title")).toBeInTheDocument();
    });

    it("Add button has correct aria-label", () => {
      render(<TodoInput onSubmit={() => {}} />);
      
      expect(screen.getByRole("button")).toHaveAttribute("aria-label", "Add todo");
    });
  });

  describe("submission", () => {
    it("calls onSubmit with trimmed title when form is submitted", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      
      render(<TodoInput onSubmit={onSubmit} />);
      
      await user.type(screen.getByLabelText("New todo title"), "  Buy milk  ");
      await user.click(screen.getByRole("button", { name: /add/i }));
      
      expect(onSubmit).toHaveBeenCalledWith("Buy milk");
    });

    it("calls onSubmit when Enter is pressed", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      
      render(<TodoInput onSubmit={onSubmit} />);
      
      await user.type(screen.getByLabelText("New todo title"), "Buy milk{Enter}");
      
      expect(onSubmit).toHaveBeenCalledWith("Buy milk");
    });

    it("clears input after successful submit", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      
      render(<TodoInput onSubmit={onSubmit} />);
      
      const input = screen.getByLabelText("New todo title");
      await user.type(input, "Buy milk{Enter}");
      
      expect(input).toHaveValue("");
    });

    it("focuses input after successful submit", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      
      render(<TodoInput onSubmit={onSubmit} />);
      
      const input = screen.getByLabelText("New todo title");
      await user.type(input, "Buy milk{Enter}");
      
      expect(input).toHaveFocus();
    });
  });

  describe("validation", () => {
    it("shows error on empty submit and does not call onSubmit", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      
      render(<TodoInput onSubmit={onSubmit} />);
      
      await user.click(screen.getByRole("button", { name: /add/i }));
      
      expect(onSubmit).not.toHaveBeenCalled();
      expect(screen.getByRole("alert")).toHaveTextContent("Title is required");
    });

    it("shows error on whitespace-only submit", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      
      render(<TodoInput onSubmit={onSubmit} />);
      
      await user.type(screen.getByLabelText("New todo title"), "   ");
      await user.click(screen.getByRole("button", { name: /add/i }));
      
      expect(onSubmit).not.toHaveBeenCalled();
      expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("does not clear input on validation error", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      
      render(<TodoInput onSubmit={onSubmit} />);
      
      const input = screen.getByLabelText("New todo title");
      await user.type(input, "   ");
      await user.click(screen.getByRole("button", { name: /add/i }));
      
      expect(input).toHaveValue("   ");
    });

    it("clears error when user types valid input after error", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      
      render(<TodoInput onSubmit={onSubmit} />);
      
      // First trigger the error
      await user.click(screen.getByRole("button", { name: /add/i }));
      expect(screen.getByRole("alert")).toBeInTheDocument();
      
      // Now type valid input
      await user.type(screen.getByLabelText("New todo title"), "Buy milk");
      
      // Error should be gone
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("disabled state", () => {
    it("disables input when disabled prop is true", () => {
      render(<TodoInput onSubmit={() => {}} disabled />);
      
      expect(screen.getByLabelText("New todo title")).toBeDisabled();
    });

    it("disables button when disabled prop is true", () => {
      render(<TodoInput onSubmit={() => {}} disabled />);
      
      expect(screen.getByRole("button", { name: /add/i })).toBeDisabled();
    });
  });
});
