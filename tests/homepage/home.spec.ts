import { test, expect } from "@playwright/test";
import exp from "constants";

test.describe("Home page with no auth", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("https://practicesoftwaretesting.com/");
  });

  test("visual test", async ({ page, headless }) => {
    await page.waitForLoadState("networkidle");
    headless
      ? await test.step("visual test", async () => {
          await expect(page).toHaveScreenshot("home-page-no-auth.png", {
            mask: [page.getByTitle("Practice Software Testing - Toolshop")],
          });
        })
      : console.log("Running in Headed mode, no screenshot comparison");
  });

  test("check sign in", async ({ page }) => {
    await expect(page.getByTestId("nav-sign-in")).toHaveText("Sign in");
  });

  test("validate page title", async ({ page }) => {
    await expect(page).toHaveTitle(
      "Practice Software Testing - Toolshop - v5.0",
    );
  });

  test("grid loads with 9 items", async ({ page }) => {
    const productGrid = page.locator(".col-md-9");
    await expect(productGrid.getByRole("link")).toHaveCount(9);
    expect(await productGrid.getByRole("link").count()).toBe(9);
  });

  test("search for Thor Hammer", async ({ page }) => {
    const productGrid = page.locator(".col-md-9");
    await page.getByTestId("search-query").fill("Thor Hammer");
    await page.getByTestId("search-submit").click();
    await expect(productGrid.getByRole("link")).toHaveCount(1);
    await expect(page.getByAltText("Thor Hammer")).toBeVisible();
  });
});

test.describe("Home page customer 01 auth", () => {
  test.use({ storageState: ".auth/customer01.json" });
  test.beforeEach(async ({ page }) => {
    await page.goto("https://practicesoftwaretesting.com/");
  });

  test("visual test authorized", async ({ page, headless }) => {
    await page.waitForLoadState("networkidle");
    headless
      ? await test.step("visual test", async () => {
          await expect(page).toHaveScreenshot("home-page-customer01.png", {
            mask: [page.getByTitle("Practice Software Testing - Toolshop")],
          });
        })
      : console.log("Running in Headed mode, no screenshot comparison");
  });
  test("check customer 01 is signed in", async ({ page }) => {
    await expect(page.getByTestId("nav-sign-in")).not.toBeVisible();
    await expect(page.getByTestId("nav-menu")).toContainText("Test User");
  });
});

test("validate product data is visible in ui from api", async ({ page }) => {
  await test.step("intercept products", async () => {
    let products: any;
    await page.route(
      "https://api.practicesoftwaretesting.com/products**",
      async (route) => {
        const response = await route.fetch();
        products = await response.json();
        route.continue();
      },
    );

    await page.goto("/");

    const productGrid = page.locator(".col-md-9");

    // console.log(productGrid);

    await expect(productGrid).toContainText("Hammer");

    for (const product of products.data) {
      await expect(productGrid).toContainText(product.name);
      await expect(productGrid).toContainText(String(product.price));
    }
  });
});

test("validate product data is visible from modified", async ({ page }) => {
  await test.step("overwrite products api", async () => {
    let json: any;
    await page.route(
      "https://api.practicesoftwaretesting.com/products**",
      async (route) => {
        const response = await route.fetch();
        json = await response.json();
        json.data[0]["name"] = "mocked product";
        json.data[0]["price"] = 10000;
        json.data[0]["in_stock"] = false;
        route.fulfill({ response, json });
      },
    );

    await page.goto("/");

    const productGrid = page.locator(".col-md-9");
    await expect(productGrid.getByRole("link").first()).toContainText(
      "mocked product",
    );

    await expect(productGrid).toContainText("mocked product");

    for (const product of json.data) {
      await expect(productGrid).toContainText(product.name);
      await expect(productGrid).toContainText(String(product.price));
    }
  });
});


