import { test, expect } from "@playwright/test";

test.use({ channel: process.env.BROWSER_CHANNEL || "chrome", baseURL: process.env.APP_URL || "http://127.0.0.1:5173" });

test("favorites and personal notification controls update after saving", async ({ page }) => {
  const state = { user: { id: "farmer", name: "Demo", role: "farmer" }, farms: [], transactions: [], tasks: [], prices: [], plans: [], bookings: [], notices: [], complaints: [], reviews: [], users: [], favorites: [], notifications: [{ id: "n1", text: "Booking accepted", link: "/bookings", read: false }], machines: [{ id: "m1", userId: "owner", name: "Tractor", district: "Lahore", rate: 1000, unit: "hour", active: true }] };
  await page.route("**/api/**", async route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/state")) return route.fulfill({ json: state });
    if (path.endsWith("/favorites/m1")) state.favorites = route.request().method() === "POST" ? ["m1"] : [];
    if (path.endsWith("/notifications/n1")) state.notifications[0].read = true;
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto("/machines");
  await page.getByRole("button", { name: "Save favorite" }).click();
  await expect(page.getByRole("button", { name: "Remove favorite" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Favorites only" }).click();
  await expect(page.getByText("Tractor", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Favorites only" }).click();
  await page.getByRole("button", { name: "Remove favorite" }).click();
  await expect(page.getByRole("button", { name: "Save favorite" })).toHaveAttribute("aria-pressed", "false");
  await page.goto("/notices");
  await expect(page.getByText("Booking accepted")).toBeVisible();
  await page.getByRole("button", { name: "Mark read", exact: true }).click();
  await expect(page.getByRole("button", { name: "Mark unread" })).toBeVisible();
});
