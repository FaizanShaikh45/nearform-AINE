import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { LoadingState } from "../../src/app/components/loading-state";

describe("LoadingState", () => {
  it("renders skeleton rows", () => {
    render(<LoadingState />);
    
    expect(screen.getByTestId("loading-state")).toBeInTheDocument();
  });

  it("renders 3 skeleton items", () => {
    const { container } = render(<LoadingState />);
    
    const skeletonItems = container.querySelectorAll(".animate-pulse");
    expect(skeletonItems).toHaveLength(3);
  });

  it("has proper structure for each skeleton item", () => {
    const { container } = render(<LoadingState />);
    
    const skeletonItems = container.querySelectorAll(".animate-pulse");
    skeletonItems.forEach((item) => {
      // Each skeleton should have a checkbox placeholder and a title placeholder
      const placeholders = item.querySelectorAll(".bg-gray-300");
      expect(placeholders.length).toBeGreaterThanOrEqual(2);
    });
  });
});
