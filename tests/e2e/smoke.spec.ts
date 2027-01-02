import { expect, test } from "@playwright/test";

test.describe("HOME — Smoke de infraestructura E2E", () => {
  test("configuración detectada correctamente", async ({ page }) => {
    test.skip(
      !process.env.PLAYWRIGHT_RUN_SMOKE,
      "Escenario funcional diferido a la fase E2E; solo se verifica descubrimiento de Playwright.",
    );

    await page.goto("/");
    await expect(page).toHaveTitle(/KODA/i);
  });
});
