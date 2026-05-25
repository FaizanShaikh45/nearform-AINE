import { expect, test } from "@playwright/test";

test.describe("Create Todo", () => {
  test.beforeEach(async ({ request }) => {
    // Clear all existing todos
    const listRes = await request.get("/api/todos");
    const { data } = await listRes.json();
    
    for (const todo of data) {
      await request.delete(`/api/todos/${todo.id}`);
    }
  });

  test("creates a todo via Enter key and persists across refresh (UJ-1)", async ({ page }) => {
    await page.goto("/");
    
    // Type and press Enter
    const input = page.getByPlaceholder("What needs doing?");
    await input.fill("Buy milk");
    await input.press("Enter");
    
    // Wait for the POST to complete
    await page.waitForResponse((resp) =>
      resp.url().includes("/api/todos") && resp.request().method() === "POST"
    );
    
    // Todo should appear
    await expect(page.getByText("Buy milk")).toBeVisible();
    
    // Input should be cleared
    await expect(input).toHaveValue("");
    
    // Reload the page
    await page.reload();
    
    // Todo should still be there (persisted)
    await expect(page.getByText("Buy milk")).toBeVisible();
  });

  test("creates a todo via Add button click", async ({ page }) => {
    await page.goto("/");
    
    await page.getByPlaceholder("What needs doing?").fill("Call landlord");
    await page.getByRole("button", { name: /add/i }).click();
    
    // Wait for the POST to complete
    await page.waitForResponse((resp) =>
      resp.url().includes("/api/todos") && resp.request().method() === "POST"
    );
    
    await expect(page.getByText("Call landlord")).toBeVisible();
  });

  test("shows validation error for empty title", async ({ page }) => {
    await page.goto("/");
    
    await page.getByRole("button", { name: /add/i }).click();
    
    await expect(page.getByText("Title is required")).toBeVisible();
  });

  test("new todos appear at the top of the list", async ({ page, request }) => {
    // Seed an existing todo
    await request.post("/api/todos", {
      data: { title: "Existing todo" },
    });

    await page.goto("/");
    
    // Verify existing todo is shown
    await expect(page.getByText("Existing todo")).toBeVisible();
    
    // Add a new todo
    await page.getByPlaceholder("What needs doing?").fill("New todo");
    await page.getByRole("button", { name: /add/i }).click();
    
    // Wait for the POST
    await page.waitForResponse((resp) =>
      resp.url().includes("/api/todos") && resp.request().method() === "POST"
    );
    
    // New todo should be first
    const items = page.getByTestId("todo-item");
    await expect(items.first()).toContainText("New todo");
  });
});
