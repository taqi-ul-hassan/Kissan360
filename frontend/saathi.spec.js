import { test, expect } from "@playwright/test";

test.use({ channel: process.env.BROWSER_CHANNEL || "chrome", baseURL: process.env.APP_URL || "http://127.0.0.1:5173" });

test("voice input falls back to text and Khata requires confirmation", async ({ page }) => {
  let saves = 0;
  const state = { user: { id: "u1", name: "Demo", role: "farmer" }, farms: [{ id: "f1", name: "Field", district: "Lahore", acres: 2 }], prices: [], plans: [], transactions: [], tasks: [], machines: [], bookings: [], notices: [], notifications: [], favorites: [], reviews: [], complaints: [], users: [] };
  await page.addInitScript(() => { window.SpeechRecognition = undefined; window.webkitSpeechRecognition = undefined; });
  await page.route("**/api/state", (route) => route.fulfill({ json: state }));
  await page.route("**/api/transactions", async (route) => { saves++; await route.fulfill({ json: { ok: true } }); });
  await page.goto("/");
  await page.getByRole("button", { name: "Kissan360 Saathi" }).click();
  await page.getByRole("button", { name: "Speak" }).click();
  await expect(page.getByText("Voice input is unavailable. Please type your message.")).toBeVisible();
  await page.getByLabel("Your question or transaction").fill("khaad 15 hazaar");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("heading", { name: "Review the transaction" })).toBeVisible();
  await expect(page.getByLabel("Amount (PKR)")).toHaveValue("15000");
  expect(saves).toBe(0);
  const panel = page.locator(".saathi-draft");
  await panel.locator("select").nth(0).selectOption("f1");
  await panel.locator("select").nth(1).selectOption("expense");
  await panel.getByLabel("Category").fill("Fertilizer");
  await panel.locator("select").nth(2).selectOption("paid");
  await panel.getByRole("button", { name: "Confirm and save" }).click();
  await expect(page.getByText("Transaction saved.")).toBeVisible();
  expect(saves).toBe(1);
});
