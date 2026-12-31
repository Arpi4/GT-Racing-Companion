import { expect, test } from "@playwright/test";

test("guest can open registration form", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Regisztráció" })).toBeVisible();
  await page.getByRole("button", { name: "Regisztráció" }).click();
  await expect(page.getByPlaceholder("Megjelenített név")).toBeVisible();
  await expect(page.getByPlaceholder("Jelszó megerősítése")).toBeVisible();
});
