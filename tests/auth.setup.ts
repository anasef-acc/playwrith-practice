import { test as setup, expect } from "@playwright/test";
import { LoginPage } from "../lib/pages/login/login.page";
import { registerUser } from "@datafactory/register"

setup("Create customer 01 auth", async ({ page, context }, testInfo) => {
  const email = `user${Date.now()}${testInfo.workerIndex}@emaill.com`;
  const password = "P@ssAut0!1234";

  await registerUser(email, password);
  process.env.EMAIL = email;
  process.env.PASSWORD = password;
  const customer01AuthFile = ".auth/customer01.json";

  const loginPage = new LoginPage(page);

  await loginPage.goto();

  await loginPage.login(email, password);

  await expect(page.getByTestId("nav-menu")).toContainText("Test User");
  await context.storageState({ path: customer01AuthFile });
});
