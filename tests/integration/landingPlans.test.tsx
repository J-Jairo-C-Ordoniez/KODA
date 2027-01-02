import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { render, screen, waitFor, within } from "../utils/render";
import { LandingPlansProvider } from "@/features/landing/context/LandingPlansContext";
import Header from "@/features/landing/components/Header/Header";
import Plans from "@/features/landing/components/Main/sections/Plans";
import Footer from "@/features/landing/components/Footer/Footer";
import {
  mockPlans,
  PLANS_ENDPOINT,
} from "../mocks/plans";
import { server } from "../mocks/server";

vi.mock("@gsap/react", () => ({
  useGSAP: () => {},
}));

vi.mock("gsap", () => ({
  default: {
    registerPlugin: vi.fn(),
    set: vi.fn(),
    timeline: vi.fn(() => ({
      to: vi.fn().mockReturnThis(),
      fromTo: vi.fn().mockReturnThis(),
      play: vi.fn(),
      reverse: vi.fn(),
      kill: vi.fn(),
    })),
    utils: { selector: () => () => [] },
  },
  gsap: {
    registerPlugin: vi.fn(),
    set: vi.fn(),
    timeline: vi.fn(() => ({
      to: vi.fn().mockReturnThis(),
      fromTo: vi.fn().mockReturnThis(),
      play: vi.fn(),
      reverse: vi.fn(),
      kill: vi.fn(),
    })),
  },
}));

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {},
}));

function renderIntegratedLanding() {
  return render(
    <LandingPlansProvider>
      <Header />
      <main>
        <Plans />
      </main>
      <Footer />
    </LandingPlansProvider>,
  );
}

describe("Integración — LandingPlansProvider + Header + Plans + Footer", () => {
  it("alimenta todos los componentes con 1 sola petición HTTP cuando hay planes disponibles", async () => {
    let requestCount = 0;
    server.use(
      http.get(PLANS_ENDPOINT, () => {
        requestCount += 1;
        return HttpResponse.json({ success: true, data: mockPlans });
      }),
    );

    const { container } = renderIntegratedLanding();

    const list = await screen.findByRole("list", {
      name: "Planes disponibles en KODA",
    });

    expect(requestCount).toBe(1);
    expect(container.querySelector("#plans")).toBeInTheDocument();
    expect(within(list).getAllByRole("article")).toHaveLength(2);
    // Header desktop + menú móvil + Footer
    expect(container.querySelectorAll('header a[href="#plans"]')).toHaveLength(1);
    expect(container.querySelectorAll('#mobile-menu a[href="#plans"]')).toHaveLength(1);
    expect(container.querySelectorAll('footer a[href="#plans"]')).toHaveLength(1);
  });

  it("oculta #plans y todos los enlaces #plans en desktop, móvil y footer cuando data: [] (TC-H17)", async () => {
    let requestCount = 0;
    server.use(
      http.get(PLANS_ENDPOINT, () => {
        requestCount += 1;
        return HttpResponse.json({ success: true, data: [] });
      }),
    );

    const { container } = renderIntegratedLanding();

    await waitFor(() => {
      expect(container.querySelector("#plans")).not.toBeInTheDocument();
    });

    expect(requestCount).toBe(1);
    expect(container.querySelectorAll('header a[href="#plans"]')).toHaveLength(0);
    expect(container.querySelectorAll('#mobile-menu a[href="#plans"]')).toHaveLength(0);
    expect(container.querySelectorAll('footer a[href="#plans"]')).toHaveLength(0);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it.each([
    [
      "error HTTP",
      () =>
        HttpResponse.json(
          { success: false, error: "Servicio caído", code: "HTTP_503" },
          { status: 503 },
        ),
      "Servicio caído",
    ],
    [
      "error de conexión",
      () => HttpResponse.error(),
      "No pudimos conectarnos para cargar los planes. Intenta de nuevo.",
    ],
    [
      "JSON inválido",
      () =>
        new HttpResponse("{invalid-json", {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      "No pudimos cargar los planes en este momento. Intenta de nuevo.",
    ],
    [
      "datos inválidos",
      () =>
        HttpResponse.json({
          success: true,
          data: [{ planId: "", name: "", price: -10 }],
        }),
      "Los datos de planes recibidos no son válidos. Intenta de nuevo.",
    ],
  ])(
    "ante %s muestra alerta, mantiene #plans y conserva los 3 enlaces #plans con una sola petición",
    async (_label, respond, expectedMessage) => {
      let requestCount = 0;
      server.use(
        http.get(PLANS_ENDPOINT, () => {
          requestCount += 1;
          return respond();
        }),
      );

      const { container } = renderIntegratedLanding();

      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent(expectedMessage);
      expect(requestCount).toBe(1);
      expect(container.querySelector("#plans")).toBeInTheDocument();
      expect(container.querySelectorAll('header a[href="#plans"]')).toHaveLength(1);
      expect(container.querySelectorAll('#mobile-menu a[href="#plans"]')).toHaveLength(1);
      expect(container.querySelectorAll('footer a[href="#plans"]')).toHaveLength(1);
    },
  );
});
