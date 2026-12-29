import { test, expect } from "@playwright/test";

test.use({
  channel: process.env.BROWSER_CHANNEL || "chrome",
  baseURL: process.env.APP_URL || "http://127.0.0.1:5173",
});

test("theme control persists across reload, navigation and RTL mobile layout", async ({ page }) => {
  await page.route("**/api/state", (route) =>
    route.fulfill({
      json: { user: null, farms: [], transactions: [], machines: [], prices: [] },
    }),
  );
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("theme", "light"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const theme = page.getByRole("button", { name: "Dark mode" });
  await expect(theme).toHaveAttribute("aria-pressed", "false");
  await theme.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(theme).toHaveAttribute("aria-pressed", "true");
  await page.goto("/login");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByText("اردو").click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("button", { name: "تاریک منظر" })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
