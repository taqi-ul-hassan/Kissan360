import {test, expect} from "@playwright/test";
test.use({channel: process.env.BROWSER_CHANNEL || "chrome", baseURL: process.env.APP_URL || "http://127.0.0.1:5173"});
test("learning center handles an empty library and filters configured lessons", async ({page}) => {
  await page.route("**/api/state", route => route.fulfill({json:{user:{id:"f1",name:"Demo",role:"farmer"},farms:[],transactions:[],tasks:[],prices:[],plans:[],bookings:[],notices:[],complaints:[],reviews:[],users:[],machines:[]}}));
  await page.route("**/media/library.json", route => route.fulfill({json:[]}));
  await page.goto("/learning");
  await expect(page.getByText("No videos have been added yet")).toBeVisible();
  await page.unroute("**/media/library.json");
  await page.route("**/media/library.json", route => route.fulfill({json:[{id:"wheat",title:"Example wheat lesson",category:"Wheat cultivation",src:"/media/example.mp4",source:"Example"},{id:"rice",title:"Example rice lesson",category:"Rice cultivation",src:"/media/example2.mp4",source:"Example"}]}));
  await page.reload();
  await page.getByLabel("Category").selectOption("Wheat cultivation");
  await expect(page.getByText("Example wheat lesson")).toBeVisible();
  await expect(page.getByText("Example rice lesson")).toHaveCount(0);
});
