import { describe, expect, it } from "vitest";
import { delay, http, HttpResponse } from "msw";
import { render, screen, waitFor } from "../utils/render";
import { LandingPlansProvider } from "@/features/landing/context/LandingPlansContext";
import Footer from "@/features/landing/components/Footer/Footer";
import Header from "@/features/landing/components/Header/Header";
import Plans from "@/features/landing/components/Main/sections/Plans";
import {
  mockPlans,
  PLANS_ENDPOINT,
  plansEmptyHandler,
  plansHttpErrorHandler,
  plansNetworkErrorHandler,
} from "../mocks/plans";
import { server } from "../mocks/server";

describe("Footer — sincronización del enlace #plans con LandingPlansContext", () => {
  it("mantiene el enlace #plans durante la carga inicial", async () => {
    server.use(
      http.get(PLANS_ENDPOINT, async () => {
        await delay(80);
        return HttpResponse.json({ success: true, data: mockPlans });
      }),
    );

    const { container } = render(
      <LandingPlansProvider>
        <Footer />
      </LandingPlansProvider>,
    );

    expect(container.querySelectorAll('footer a[href="#plans"]')).toHaveLength(1);

    await waitFor(() => {
      expect(container.querySelectorAll('footer a[href="#plans"]')).toHaveLength(1);
    });
  });

  it("muestra el enlace #plans cuando existen planes disponibles", async () => {
    const { container } = render(
      <LandingPlansProvider>
        <Footer />
      </LandingPlansProvider>,
    );

    await waitFor(() => {
      const footerPlansLink = screen.getByRole("link", { name: "Planes" });
      expect(footerPlansLink).toHaveAttribute("href", "#plans");
    });

    expect(container.querySelectorAll('footer a[href="#plans"]')).toHaveLength(1);
  });

  it("oculta el enlace #plans cuando la API confirma data: []", async () => {
    server.use(plansEmptyHandler());

    const { container } = render(
      <LandingPlansProvider>
        <Footer />
      </LandingPlansProvider>,
    );

    await waitFor(() => {
      expect(container.querySelectorAll('footer a[href="#plans"]')).toHaveLength(0);
    });

    expect(screen.queryByRole("link", { name: "Planes" })).not.toBeInTheDocument();
  });

  it.each([
    ["error HTTP", () => plansHttpErrorHandler(500, "Error interno")],
    ["error de conexión", () => plansNetworkErrorHandler()],
  ])("conserva el enlace #plans cuando ocurre %s", async (_label, makeHandler) => {
    server.use(makeHandler());

    const { container } = render(
      <LandingPlansProvider>
        <Footer />
      </LandingPlansProvider>,
    );

    await waitFor(() => {
      expect(container.querySelectorAll('footer a[href="#plans"]')).toHaveLength(1);
    });
  });

  it("realiza una sola petición HTTP al compartir LandingPlansProvider entre Header, Plans y Footer", async () => {
    let requestCount = 0;
    server.use(
      http.get(PLANS_ENDPOINT, () => {
        requestCount += 1;
        return HttpResponse.json({ success: true, data: mockPlans });
      }),
    );

    const { container } = render(
      <LandingPlansProvider>
        <Header />
        <Plans />
        <Footer />
      </LandingPlansProvider>,
    );

    await screen.findByRole("list", { name: "Planes disponibles en KODA" });

    expect(requestCount).toBe(1);
    // Header desktop + menú móvil + Footer
    expect(container.querySelectorAll('a[href="#plans"]')).toHaveLength(3);
  });
});
