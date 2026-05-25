import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Accessibility", () => {
  test.beforeEach(async ({ request }) => {
    const listRes = await request.get("/api/todos");
    const { data } = await listRes.json();
    for (const todo of data) {
      await request.delete(`/api/todos/${todo.id}`);
    }
  });

  test("empty state has no critical accessibility violations", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByTestId("empty-state")).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const criticalViolations = results.violations.filter(
      (v) => v.impact === "critical"
    );

    expect(criticalViolations).toHaveLength(0);
  });

  test("populated state has no critical accessibility violations", async ({
    page,
    request,
  }) => {
    await request.post("/api/todos", { data: { title: "First task" } });
    await request.post("/api/todos", { data: { title: "Second task" } });

    const patchRes = await request.get("/api/todos");
    const { data } = await patchRes.json();
    await request.patch(`/api/todos/${data[0].id}`, {
      data: { completed: true },
    });

    await page.goto("/");

    await expect(page.getByTestId("todo-list")).toBeVisible();
    await expect(page.getByTestId("todo-item")).toHaveCount(2);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const criticalViolations = results.violations.filter(
      (v) => v.impact === "critical"
    );

    expect(criticalViolations).toHaveLength(0);
  });

  test("error state has no critical accessibility violations", async ({
    page,
  }) => {
    await page.goto("/");
    
    await expect(page.getByTestId("empty-state")).toBeVisible();

    await page.route("**/api/todos", (route) => {
      if (route.request().method() === "GET") {
        route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({
            error: { code: "DB_UNAVAILABLE", message: "Database unavailable" },
          }),
        });
      } else {
        route.continue();
      }
    });

    await page.getByPlaceholder("What needs doing?").fill("Test task");
    await page.getByRole("button", { name: /add/i }).click();

    await expect(page.getByRole("alert")).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const criticalViolations = results.violations.filter(
      (v) => v.impact === "critical"
    );

    expect(criticalViolations).toHaveLength(0);
  });
});
