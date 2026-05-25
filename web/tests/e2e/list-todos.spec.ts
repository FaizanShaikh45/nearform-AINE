import { expect, test } from "@playwright/test";

test.describe("List Todos", () => {
  test.beforeEach(async ({ request }) => {
    // Clear existing todos and seed new ones
    const listRes = await request.get("/api/todos");
    const { data } = await listRes.json();
    
    for (const todo of data) {
      await request.delete(`/api/todos/${todo.id}`);
    }
    
    // Seed 2 todos (slight delay to ensure order)
    await request.post("/api/todos", {
      data: { title: "First todo" },
    });
    // Small delay to ensure different createdAt timestamps
    await new Promise((r) => setTimeout(r, 50));
    await request.post("/api/todos", {
      data: { title: "Second todo" },
    });
  });

  test("renders seeded todos after page load", async ({ page }) => {
    await page.goto("/");
    
    // Wait for the list to appear
    await expect(page.getByTestId("todo-list")).toBeVisible();
    
    // Should have exactly 2 items
    const items = page.getByTestId("todo-item");
    await expect(items).toHaveCount(2);
    
    // Both should be visible
    await expect(page.getByText("First todo")).toBeVisible();
    await expect(page.getByText("Second todo")).toBeVisible();
  });

  test("shows active and complete todos with visual distinction", async ({ page, request }) => {
    // Mark one todo as complete via API
    const listRes = await request.get("/api/todos");
    const { data } = await listRes.json();
    
    const patchRes = await request.patch(`/api/todos/${data[0].id}`, {
      data: { completed: true },
    });
    
    // Verify patch worked
    expect(patchRes.ok()).toBeTruthy();

    await page.goto("/");
    
    // Both should be visible
    const checkboxes = page.getByRole("checkbox");
    await expect(checkboxes).toHaveCount(2);
    
    // One should be checked (completed), one not
    await expect(checkboxes.first()).toBeChecked();
    await expect(checkboxes.last()).not.toBeChecked();
  });
});
