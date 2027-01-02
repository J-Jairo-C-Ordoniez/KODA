import { expect, test, type Page } from "@playwright/test";

const MOCK_PLANS = [
  {
    planId: "plan-basico",
    name: "Básico",
    description: "Ideal para comenzar a organizar tu tienda.",
    price: 49000,
    interval: "mes",
    feature: ["Hasta 200 productos", "Control de ventas básico"],
  },
  {
    planId: "plan-empresarial",
    name: "Empresarial",
    description: "Pensado para negocios en crecimiento.",
    price: 99000,
    interval: "mes",
    feature: ["Productos ilimitados", "Múltiples empleados", "Reportes avanzados"],
  },
];

const NAV_HEADER_SELECTOR = 'header[aria-label="Navegación de Koda"]';

async function mockPlansRoute(
  page: Page,
  body: unknown,
  status = 200,
) {
  await page.route("**/api/plans", async (route) => {
    await route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
}

test.describe("HOME (/) — Pruebas E2E", () => {
  test("carga metadatos, footer y no emite errores de consola no controlados (TC-H08, TC-H10, TC-H11, TC-H33)", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });

    await mockPlansRoute(page, { success: true, data: MOCK_PLANS });
    await page.goto("/");

    await expect(page).toHaveTitle(/KODA/i);
    const metaDescription = page.locator('meta[name="description"]');
    await expect(metaDescription).toHaveAttribute(
      "content",
      /tiendas de ropa/i,
    );

    const footer = page.locator("footer");
    await expect(footer).toBeVisible();
    await expect(
      footer.getByRole("link", { name: "Iniciar sesión" }),
    ).toHaveAttribute("href", "/auth/login");
    await expect(
      footer.getByRole("link", { name: "Registrar negocio" }),
    ).toHaveAttribute("href", "/auth/register");
    await expect(
      footer.getByRole("link", { name: "Términos y Condiciones" }),
    ).toHaveAttribute("href", "/legal/termsAndConditions");
    await expect(
      footer.getByRole("link", { name: "Política de Privacidad" }),
    ).toHaveAttribute("href", "/legal/privacyPolicy");
    await expect(
      footer.getByRole("link", { name: "Política de Cookies" }),
    ).toHaveAttribute("href", "/legal/cookiesPolicy");

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("muestra planes, badge Popular y enlaces #plans sincronizados (TC-H13, TC-H19, TC-H20, TC-H21)", async ({
    page,
  }) => {
    await mockPlansRoute(page, { success: true, data: MOCK_PLANS });
    await page.goto("/");

    const plansSection = page.locator("#plans");
    await expect(plansSection).toBeAttached({ timeout: 15000 });
    await plansSection.scrollIntoViewIfNeeded();

    const plansList = plansSection.getByRole("list", {
      name: "Planes disponibles en KODA",
    });
    await expect(plansList).toBeAttached();

    const cards = plansList.locator("article");
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0).getByText("Popular")).toHaveCount(0);
    await expect(cards.nth(1).getByText("Popular")).toHaveCount(1);
    await expect(
      cards.nth(1).locator('a[href="/auth/register"]'),
    ).toContainText("Elegir Empresarial");

    await expect(page.locator(`${NAV_HEADER_SELECTOR} a[href="#plans"]`)).toHaveCount(1);
    await expect(page.locator('#mobile-menu a[href="#plans"]')).toHaveCount(1);
    await expect(page.locator('footer a[href="#plans"]')).toHaveCount(1);
  });

  test("oculta #plans y todos los enlaces #plans cuando API responde data: [] (TC-H17)", async ({
    page,
  }) => {
    await mockPlansRoute(page, { success: true, data: [] });
    await page.goto("/");

    await expect(page.locator("#plans")).toHaveCount(0, { timeout: 15000 });
    await expect(page.locator(`${NAV_HEADER_SELECTOR} a[href="#plans"]`)).toHaveCount(0);
    await expect(page.locator('#mobile-menu a[href="#plans"]')).toHaveCount(0);
    await expect(page.locator('footer a[href="#plans"]')).toHaveCount(0);
    await expect(page.locator('#plans [role="alert"]')).toHaveCount(0);
  });

  test("muestra alerta y conserva #plans ante error HTTP 503 (TC-H15)", async ({
    page,
  }) => {
    await mockPlansRoute(
      page,
      { success: false, error: "Servicio no disponible", code: "HTTP_503" },
      503,
    );
    await page.goto("/");

    const alert = page.locator('#plans [role="alert"]');
    await expect(alert).toBeAttached({ timeout: 15000 });
    await expect(alert).toContainText("Servicio no disponible");
    await expect(page.locator("#plans")).toBeAttached();
    await expect(page.locator(`${NAV_HEADER_SELECTOR} a[href="#plans"]`)).toHaveCount(1);
    await expect(page.locator('#mobile-menu a[href="#plans"]')).toHaveCount(1);
    await expect(page.locator('footer a[href="#plans"]')).toHaveCount(1);
  });

  test("navegación del header visible tras scroll y menú móvil interactivo (TC-H22–TC-H25, TC-H28)", async ({
    page,
    isMobile,
  }) => {
    await mockPlansRoute(page, { success: true, data: MOCK_PLANS });
    await page.goto("/");

    await page.locator("#plans").scrollIntoViewIfNeeded();

    const header = page.locator(NAV_HEADER_SELECTOR);
    await expect(header).toHaveAttribute("aria-hidden", "false", { timeout: 10000 });

    if (isMobile) {
      const toggleButton = header.locator('button[aria-controls="mobile-menu"]');
      await expect(toggleButton).toBeVisible();
      await toggleButton.click();

      await expect(toggleButton).toHaveAttribute("aria-expanded", "true");
      await expect(toggleButton).toHaveAttribute(
        "aria-label",
        "Cerrar menú de navegación",
      );
      await expect(page.locator("#mobile-menu")).toHaveAttribute(
        "aria-hidden",
        "false",
      );

      await page.keyboard.press("Escape");
      await expect(toggleButton).toHaveAttribute("aria-expanded", "false");
      await expect(toggleButton).toHaveAttribute(
        "aria-label",
        "Abrir menú de navegación",
      );
    } else {
      const plansLink = page.locator(`${NAV_HEADER_SELECTOR} a[href="#plans"]`);
      await expect(plansLink).toBeVisible();
      await plansLink.focus();
      await expect(plansLink).toBeFocused();
    }
  });

  test("mantiene layout sin overflow horizontal al redimensionar y respeta reduced motion (TC-H27, TC-H29, TC-H32)", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockPlansRoute(page, { success: true, data: MOCK_PLANS });
    await page.goto("/");

    for (const viewport of [
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(viewport);
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(
        hasOverflow,
        `Overflow horizontal detectado en ${viewport.width}x${viewport.height}`,
      ).toBe(false);
    }

    const plansSection = page.locator("#plans");
    await plansSection.scrollIntoViewIfNeeded();
    await expect(
      plansSection.getByRole("heading", { name: "Planes claros." }),
    ).toBeVisible();
  });
});
