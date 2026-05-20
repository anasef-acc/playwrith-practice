import { test, expect } from "@playwright/test";
import exp from "constants";

test("validate product data is visible in ui from api", async ({ page }) => {
  await test.step("intercept products", async () => {
    let brands: any;
    await page.route(
      "https://api.practicesoftwaretesting.com/categories/tree**",
      async (route) => {
        const response = await route.fetch();
        brands = await response.json();
        route.continue();
      },
    );
    await page.goto("/");

    await page.waitForLoadState("networkidle");


    console.log(brands);

    const names = await brands.map((b: any) => b.name);
    expect(names).toStrictEqual(["Hand Tools", "Power Tools", "Other"]);

    // ensure brands and Hand Tools subcategories exist and contain "Hammer"
    expect(brands).toBeDefined();
    const handTools = brands.find((b: any) => b.name === "Hand Tools");
    expect(handTools).toBeDefined();
    const handSubNames = handTools.sub_categories.map((s: any) => s.name);
    expect(handSubNames).toContain("Hammer");

    
  });
});
