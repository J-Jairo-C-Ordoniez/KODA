import { beforeEach, describe, expect, it, vi } from "vitest";
import { delay, http, HttpResponse } from "msw";
import { render, screen, waitFor, within } from "../utils/render";
import { LandingPlansProvider } from "@/features/landing/context/LandingPlansContext";
import Plans from "@/features/landing/components/Main/sections/Plans";
import Header from "@/features/landing/components/Header/Header";
import ClearInvalidSession from "@/features/landing/components/ClearInvalidSession";
import {
  mockPlans,
  PLANS_ENDPOINT,
  plansEmptyHandler,
  plansHttpErrorHandler,
  plansInvalidDataHandler,
  plansNetworkErrorHandler,
} from "../mocks/plans";
import { server } from "../mocks/server";

const signOutMock = vi.fn();

vi.mock("next-auth/react", () => ({
  signOut: (...args: unknown[]) => signOutMock(...args),
}));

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

describe("Presentación de planes y navegación en HOME", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra el loader accesible mientras consulta planes (TC-H12)", async () => {
    server.use(
      http.get(PLANS_ENDPOINT, async () => {
        await delay(100);
        return HttpResponse.json({ success: true, data: mockPlans });
      }),
    );

    render(
      <LandingPlansProvider>
        <Plans />
      </LandingPlansProvider>,
    );

    const status = screen.getByRole("status");
    expect(status).toBeInTheDocument();
    expect(status).toHaveTextContent("Cargando planes...");

    await waitFor(() => {
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
  });

  it("renderiza la sección, tarjetas, badge Popular, características y CTA /auth/register (TC-H13, TC-H19, TC-H20, TC-H21)", async () => {
    const { container } = render(
      <LandingPlansProvider>
        <Plans />
      </LandingPlansProvider>,
    );

    const list = await screen.findByRole("list", {
      name: "Planes disponibles en KODA",
    });
    expect(container.querySelector("#plans")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Planes claros." }),
    ).toBeInTheDocument();

    const cards = within(list).getAllByRole("article");
    expect(cards).toHaveLength(2);

    const basicCard = cards[0];
    expect(within(basicCard).getByRole("heading", { name: "Básico" })).toBeInTheDocument();
    expect(within(basicCard).queryByText("Popular")).not.toBeInTheDocument();
    expect(within(basicCard).getByText("Hasta 200 productos")).toBeInTheDocument();
    expect(within(basicCard).getByText("Control de ventas básico")).toBeInTheDocument();
    expect(
      within(basicCard).getByRole("link", { name: "Elegir Básico" }),
    ).toHaveAttribute("href", "/auth/register");

    const enterpriseCard = cards[1];
    expect(
      within(enterpriseCard).getByRole("heading", { name: "Empresarial" }),
    ).toBeInTheDocument();
    expect(within(enterpriseCard).getByText("Popular")).toBeInTheDocument();
    expect(within(enterpriseCard).getByText("Productos ilimitados")).toBeInTheDocument();
    expect(
      within(enterpriseCard).getByRole("link", { name: "Elegir Empresarial" }),
    ).toHaveAttribute("href", "/auth/register");
  });

  it("oculta #plans y el enlace #plans en header desktop y menú móvil cuando data: [] (TC-H17)", async () => {
    server.use(plansEmptyHandler());

    const { container } = render(
      <LandingPlansProvider>
        <Header />
        <Plans />
      </LandingPlansProvider>,
    );

    await waitFor(() => {
      expect(container.querySelector("#plans")).not.toBeInTheDocument();
    });

    const plansLinks = container.querySelectorAll('a[href="#plans"]');
    expect(plansLinks).toHaveLength(0);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("mantiene #plans visible y muestra el enlace #plans en desktop y móvil cuando hay planes", async () => {
    const { container } = render(
      <LandingPlansProvider>
        <Header />
        <Plans />
      </LandingPlansProvider>,
    );

    await screen.findByRole("list", { name: "Planes disponibles en KODA" });

    const plansLinks = container.querySelectorAll('a[href="#plans"]');
    expect(plansLinks).toHaveLength(2);
  });

  it.each([
    ["error HTTP", () => plansHttpErrorHandler(500, "Error del servidor"), "Error del servidor"],
    [
      "error de conexión",
      () => plansNetworkErrorHandler(),
      "No pudimos conectarnos para cargar los planes. Intenta de nuevo.",
    ],
    [
      "datos inválidos",
      () => plansInvalidDataHandler(),
      "Los datos de planes recibidos no son válidos. Intenta de nuevo.",
    ],
  ])(
    "muestra alerta de error y conserva #plans y enlaces cuando ocurre %s (TC-H14, TC-H15, TC-H18)",
    async (_label, makeHandler, expectedMessage) => {
      server.use(makeHandler());

      const { container } = render(
        <LandingPlansProvider>
          <Header />
          <Plans />
        </LandingPlansProvider>,
      );

      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent(expectedMessage);
      expect(container.querySelector("#plans")).toBeInTheDocument();
      expect(container.querySelectorAll('a[href="#plans"]')).toHaveLength(2);
    },
  );

  it("ClearInvalidSession invoca signOut({ redirect: false }) sin renderizar contenido", () => {
    const { container } = render(<ClearInvalidSession />);

    expect(container).toBeEmptyDOMElement();
    expect(signOutMock).toHaveBeenCalledTimes(1);
    expect(signOutMock).toHaveBeenCalledWith({ redirect: false });
  });
});
