import { expect, test } from "@playwright/test";

test.describe("Empty State", () => {
  test.beforeEach(async ({ request }) => {
    // Clear all existing todos
    const listRes = await request.get("/api/todos");
    const { data } = await listRes.json();
    
    for (const todo of data) {
      await request.delete(`/api/todos/${todo.id}`);
    }
  });

  test("renders empty state when no todos exist", async ({ page }) => {
    await page.goto("/");
    
    // Should see the empty state
    await expect(page.getByTestId("empty-state")).toBeVisible();
    await expect(
      page.getByText("Nothing to do. Add your first task above.")
    ).toBeVisible();
    
    // Should not see the todo list
    await expect(page.getByTestId("todo-list")).not.toBeVisible();
  });

  test("empty state disappears when first todo is added", async ({ page }) => {
    await page.goto("/");
    
    // Initially shows empty state
    await expect(page.getByTestId("empty-state")).toBeVisible();
    
    // Add a todo
    await page.getByPlaceholder("What needs doing?").fill("First task");
    await page.getByRole("button", { name: /add/i }).click();
    
    // Wait for POST to complete
    await page.waitForResponse((resp) =>
      resp.url().includes("/api/todos") && resp.request().method() === "POST"
    );
    
    // Empty state should be gone
    await expect(page.getByTestId("empty-state")).not.toBeVisible();
    
    // Todo should be visible
    await expect(page.getByText("First task")).toBeVisible();
  });
});
