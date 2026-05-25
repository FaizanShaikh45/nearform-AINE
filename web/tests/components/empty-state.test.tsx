import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { EmptyState } from "../../src/app/components/empty-state";

describe("EmptyState", () => {
  it("renders with the correct text", () => {
    render(<EmptyState />);
    
    expect(
      screen.getByText("Nothing to do. Add your first task above.")
    ).toBeInTheDocument();
  });

  it("has role=status for accessibility", () => {
    render(<EmptyState />);
    
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("has the test selector data-testid=empty-state", () => {
    render(<EmptyState />);
    
    expect(screen.getByTestId("empty-state")).toBeInTheDocument();
  });
});
