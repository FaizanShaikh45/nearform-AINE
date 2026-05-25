import { expect, test } from "@playwright/test";

test.describe("Delete Todo", () => {
  test.beforeEach(async ({ request }) => {
    // Clear all existing todos
    const listRes = await request.get("/api/todos");
    const { data } = await listRes.json();
    
    for (const todo of data) {
      await request.delete(`/api/todos/${todo.id}`);
    }
    
    // Seed 2 todos
    await request.post("/api/todos", {
      data: { title: "First todo" },
    });
    await new Promise((r) => setTimeout(r, 50));
    await request.post("/api/todos", {
      data: { title: "Second todo" },
    });
  });

  test("deletes a todo and persists (UJ-3)", async ({ page }) => {
    await page.goto("/");
    
    // Should have 2 items
    const items = page.getByTestId("todo-item");
    await expect(items).toHaveCount(2);
    
    // Delete the first one (Second todo, since it's most recent)
    const deleteButton = page.getByRole("button", { name: "Delete Second todo" });
    await deleteButton.click();
    
    // Wait for DELETE to complete
    await page.waitForResponse((resp) =>
      resp.url().includes("/api/todos/") && resp.request().method() === "DELETE"
    );
    
    // Should now have 1 item
    await expect(items).toHaveCount(1);
    await expect(page.getByText("Second todo")).not.toBeVisible();
    await expect(page.getByText("First todo")).toBeVisible();
    
    // Reload and verify persisted
    await page.reload();
    
    await expect(page.getByTestId("todo-item")).toHaveCount(1);
    await expect(page.getByText("First todo")).toBeVisible();
  });

  test("shows empty state when last todo is deleted", async ({ page, request }) => {
    // Clear and seed just one
    const listRes = await request.get("/api/todos");
    const { data } = await listRes.json();
    
    for (const todo of data) {
      await request.delete(`/api/todos/${todo.id}`);
    }
    
    await request.post("/api/todos", {
      data: { title: "Only todo" },
    });

    await page.goto("/");
    
    // Verify todo is there
    await expect(page.getByText("Only todo")).toBeVisible();
    
    // Delete the only todo
    await page.getByRole("button", { name: "Delete Only todo" }).click();
    
    // Wait for DELETE to complete
    await page.waitForResponse((resp) =>
      resp.url().includes("/api/todos/") && resp.request().method() === "DELETE"
    );
    
    // Should show empty state
    await expect(page.getByTestId("empty-state")).toBeVisible();
  });
});
