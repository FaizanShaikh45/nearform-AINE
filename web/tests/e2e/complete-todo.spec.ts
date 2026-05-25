import { expect, test } from "@playwright/test";

test.describe("Complete Todo", () => {
  test.beforeEach(async ({ request }) => {
    // Clear all existing todos
    const listRes = await request.get("/api/todos");
    const { data } = await listRes.json();
    
    for (const todo of data) {
      await request.delete(`/api/todos/${todo.id}`);
    }
    
    // Seed a todo
    await request.post("/api/todos", {
      data: { title: "Buy milk" },
    });
  });

  test("marks a todo complete with visual distinction and persists (UJ-2)", async ({ page }) => {
    await page.goto("/");
    
    const checkbox = page.getByRole("checkbox");
    
    // Initially unchecked
    await expect(checkbox).not.toBeChecked();
    
    // Start waiting for response before clicking
    const responsePromise = page.waitForResponse((resp) =>
      resp.url().includes("/api/todos/") && resp.request().method() === "PATCH"
    );
    
    // Click to complete
    await checkbox.click();
    
    // Should now be checked (optimistic update)
    await expect(checkbox).toBeChecked();
    
    // Title should have line-through class
    await expect(page.locator("span.line-through")).toBeVisible();
    
    // Wait for the API call to complete
    await responsePromise;
    
    // Reload and verify persisted
    await page.reload();
    
    await expect(page.getByRole("checkbox")).toBeChecked();
  });

  test("toggles back to active when clicking complete todo", async ({ page }) => {
    await page.goto("/");
    
    const checkbox = page.getByRole("checkbox");
    
    // Start waiting for first PATCH before clicking
    const firstPatchPromise = page.waitForResponse((resp) =>
      resp.url().includes("/api/todos/") && resp.request().method() === "PATCH"
    );
    
    // Complete it
    await checkbox.click();
    await expect(checkbox).toBeChecked();
    
    // Wait for the first PATCH to complete
    await firstPatchPromise;
    
    // Start waiting for second PATCH before clicking
    const secondPatchPromise = page.waitForResponse((resp) =>
      resp.url().includes("/api/todos/") && resp.request().method() === "PATCH"
    );
    
    // Un-complete it
    await checkbox.click();
    await expect(checkbox).not.toBeChecked();
    
    // Wait for the second PATCH to complete
    await secondPatchPromise;
    
    // Reload and verify
    await page.reload();
    await expect(page.getByRole("checkbox")).not.toBeChecked();
  });
});
