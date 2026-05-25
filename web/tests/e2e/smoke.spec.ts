import { expect, test } from "@playwright/test";

test("loads the homepage and the body is visible", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).toBeVisible();
});
