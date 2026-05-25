import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ErrorState } from "../../src/app/components/error-state";

describe("ErrorState", () => {
  it("renders the default error message", () => {
    render(<ErrorState onRetry={() => {}} />);
    
    expect(
      screen.getByText("Something went wrong. Please try again.")
    ).toBeInTheDocument();
  });

  it("renders a custom error message", () => {
    render(<ErrorState message="Custom error" onRetry={() => {}} />);
    
    expect(screen.getByText("Custom error")).toBeInTheDocument();
  });

  it("renders the Retry button", () => {
    render(<ErrorState onRetry={() => {}} />);
    
    expect(screen.getByTestId("retry-button")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
  });

  it("calls onRetry when Retry button is clicked", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    
    render(<ErrorState onRetry={onRetry} />);
    
    await user.click(screen.getByTestId("retry-button"));
    
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("has role=alert for accessibility", () => {
    render(<ErrorState onRetry={() => {}} />);
    
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("has the test selector data-testid=error-state", () => {
    render(<ErrorState onRetry={() => {}} />);
    
    expect(screen.getByTestId("error-state")).toBeInTheDocument();
  });
});
