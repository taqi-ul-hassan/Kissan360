import { test, expect } from "@playwright/test";
import { existsSync } from "node:fs";
if (existsSync("../backend/.env")) process.loadEnvFile("../backend/.env");
test.use({
  channel: process.env.BROWSER_CHANNEL || "chrome",
  baseURL: process.env.APP_URL || "http://127.0.0.1:5173",
});
test.setTimeout(90000);
test("landing page renders public navigation, responsive layout and Urdu", async ({
  page,
}, info) => {
  await page.route("**/api/state", (r) =>
    r.fulfill({
      json: {
        user: null,
        farms: [],
        transactions: [],
        machines: [],
        prices: [],
      },
    }),
  );
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Grow smarter",
    { timeout: 30000 },
  );
  for (const width of [1280, 768, 390]) {
    await page.setViewportSize({ width, height: 830 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
    await page.screenshot({
      path: info.outputPath("home-" + width + ".png"),
      fullPage: true,
    });
  }
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByText("اردو").click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("بہتر");
});
test("farmer can sign in, browse modules, reload and sign out", async ({
  page,
}, info) => {
  test.skip(!process.env.DEMO_PASSWORD, "Requires development seed");
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/login");
  await page.locator("input[name=email]").fill("farmer1@example.test");
  await page.locator("input[name=password]").fill(process.env.DEMO_PASSWORD);
  await page.locator("form button").click();
  await expect(page.locator("h1")).toHaveText("Dashboard", { timeout: 15000 });
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Dashboard");
  await page.screenshot({ path: info.outputPath("dashboard.png") });
  for (const path of [
    "farms",
    "plans",
    "transactions",
    "tasks",
    "prices",
    "machines",
    "bookings",
    "notices",
    "profile",
  ]) {
    await page.locator('nav a[href="/' + path + '"]').click();
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("alert")).toHaveCount(0);
  }
  await page.setViewportSize({ width: 390, height: 830 });
  await page.goto("/plans");
  await expect(page.locator("h1")).toHaveText("Crop planner");
  await page.screenshot({
    path: info.outputPath("plans-mobile.png"),
    fullPage: true,
  });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page.locator("h1")).toContainText("Grow smarter");
  expect(errors).toEqual([]);
});
test("farm, khata, calendar and planner forms persist changes", async ({
  page,
}) => {
  test.skip(!process.env.DEMO_PASSWORD, "Requires development seed");
  const name = "UI test " + Date.now();
  await page.goto("/login");
  await page.locator("input[name=email]").fill("farmer1@example.test");
  await page.locator("input[name=password]").fill(process.env.DEMO_PASSWORD);
  await page.locator("form button").click();
  await expect(page.locator("h1")).toHaveText("Dashboard", { timeout: 15000 });
  const created = [];
  try {
    for (const [route, fields] of [
      ["farms", { name, district: "Lahore", acres: "2" }],
      ["transactions", { category: name, amount: "1200" }],
      ["tasks", { title: name }],
      ["plans", { budget: "123456" }],
    ]) {
      await page.locator('nav a[href="/' + route + '"]').click();
      await page.locator("summary").first().click();
      const form = page.locator("form").first();
      if (route !== "farms")
        await form.locator("select[name=farmId]").selectOption({ label: name });
      for (const [k, v] of Object.entries(fields))
        await form.locator("[name=" + k + "]").fill(v);
      const posted = page.waitForResponse(
        (r) =>
          r.url().endsWith("/api/" + route) && r.request().method() === "POST",
        { timeout: 15000 },
      );
      await form.locator("button").click();
      const res = await posted;
      expect(res.ok(), await res.text()).toBe(true);
      created.unshift(route + "/" + (await res.json()).id);
      await expect(page.locator("details").first()).not.toHaveAttribute(
        "open",
        "",
      );
      await page.reload();
      await expect(
        page
          .locator("article")
          .filter({ hasText: route === "plans" ? "123,456" : name })
          .first(),
      ).toBeVisible();
    }
  } finally {
    for (const path of created)
      expect(
        (await page.request.delete("/api/" + path, { data: {} })).ok(),
      ).toBe(true);
  }
});
