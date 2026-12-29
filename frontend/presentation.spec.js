import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

test.use({ channel: process.env.BROWSER_CHANNEL || "chrome", baseURL: process.env.APP_URL || "http://127.0.0.1:5173" });

test("presentation has accessible controls, subtitles, missing media fallback and replay navigation", async ({ page }) => {
  await page.route("**/api/state", (route) => route.fulfill({ json: { user:null, farms:[], transactions:[], machines:[], prices:[] } }));
  await page.route("**/media/kissan360-intro.mp4", (route) => route.fulfill({status:404, body:""}));
  await page.goto("/presentation");
  await expect(page.getByRole("heading", { name: /Smarter Farming/ })).toBeVisible();
  await expect(page.locator("video")).toHaveAttribute("controls", "");
  await expect(page.locator("video track")).toHaveCount(2);
  await expect(page.locator('track[srclang="ur"]')).toHaveAttribute("label", "اردو");
  await page.getByRole("button", { name: "Play introduction" }).click();
  await expect(page.getByRole("alert")).toContainText(/could not be played|unavailable/i);
  await page.getByRole("button", { name: "Skip introduction" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Replay introduction" })).toBeVisible();
  await page.getByRole("link", { name: "Replay introduction" }).click();
  await expect(page).toHaveURL(/\/presentation$/);
  await page.setViewportSize({width:390,height:844});
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("presentation plays and replays a supplied video", async ({ page }) => {
  const video = readFileSync(new URL("../tests/fixtures/one-second.mp4", import.meta.url));
  await page.route("**/media/kissan360-intro.mp4", route => route.fulfill({ status: 200, contentType: "video/mp4", body: video }));
  await page.goto("/presentation");
  await page.getByRole("button", { name: "Play introduction" }).click();
  await expect.poll(() => page.locator("video").evaluate(v => v.currentTime)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Replay" }).click();
  await expect.poll(() => page.locator("video").evaluate(v => v.currentTime)).toBeGreaterThan(0);
});
