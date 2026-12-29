import {test, expect} from "@playwright/test";
test.use({channel: process.env.BROWSER_CHANNEL || "chrome", baseURL: process.env.APP_URL || "http://127.0.0.1:5173"});
test("crop reports require user input and display administrator responses", async ({page}) => {
  const state = {user:{id:"f1",name:"Demo",role:"farmer"},farms:[{id:"farm1",name:"Demo farm"}],transactions:[],tasks:[],prices:[],plans:[],bookings:[],notices:[],complaints:[],reviews:[],users:[],machines:[],cropReports:[]};
  await page.route("**/api/**", route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/state")) return route.fulfill({json:state});
    if (path.endsWith("/video-upload")) return route.fulfill({json:{url:"/api/files/video1"}});
    if (path.endsWith("/crop-reports")) {const body=route.request().postDataJSON(); state.cropReports.push({...body,id:"report1",videoId:"video1",status:"pending"}); return route.fulfill({json:state.cropReports[0]});}
    return route.fulfill({status:404,json:{error:"Not found"}});
  });
  await page.goto("/crop-doctor");
  await expect(page.getByText("This service does not provide automated diagnosis.", {exact:false})).toBeVisible();
  await page.getByLabel("Crop", {exact:true}).fill("Wheat");
  await page.getByLabel("Describe the problem").fill("Leaves have spots");
  await page.getByLabel("Crop video").setInputFiles({name:"crop.mp4",mimeType:"video/mp4",buffer:Buffer.from("sample")});
  await page.getByRole("button",{name:"Submit report"}).click();
  await expect.poll(() => state.cropReports.length).toBe(1);
  await expect(page.locator("article").filter({hasText:"Leaves have spots"})).toBeVisible();
});
