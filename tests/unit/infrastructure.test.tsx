import { describe, expect, it } from "vitest";
import fetchPlansApi from "@/features/landing/api/landing.api";
import {
  mockPlans,
  plansEmptyHandler,
  plansHttpErrorHandler,
  plansInvalidDataHandler,
  plansInvalidJsonHandler,
  plansNetworkErrorHandler,
} from "../mocks/plans";
import { server } from "../mocks/server";
import { renderWithUser, screen } from "../utils/render";

function SmokeButton() {
  return (
    <button type="button" aria-label="Probar entorno">
      Entorno listo
    </button>
  );
}

describe("Infraestructura QA de HOME", () => {
  it("renderiza componentes con React Testing Library y jest-dom", async () => {
    const { user } = renderWithUser(<SmokeButton />);
    const button = screen.getByRole("button", { name: "Probar entorno" });

    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent("Entorno listo");

    await user.click(button);
    expect(button).toHaveFocus();
  });

  it("intercepta respuesta exitosa de GET /api/plans con MSW", async () => {
    const plans = await fetchPlansApi();
    expect(plans).toEqual(mockPlans);
  });

  it("intercepta respuesta vacía data: [] con MSW", async () => {
    server.use(plansEmptyHandler());
    const plans = await fetchPlansApi();
    expect(plans).toEqual([]);
  });

  it("simula error HTTP en GET /api/plans con MSW", async () => {
    server.use(plansHttpErrorHandler(503, "Servicio temporalmente no disponible"));
    await expect(fetchPlansApi()).rejects.toThrow(
      "Servicio temporalmente no disponible",
    );
  });

  it("simula error de conexión en GET /api/plans con MSW", async () => {
    server.use(plansNetworkErrorHandler());
    await expect(fetchPlansApi()).rejects.toThrow(
      "No pudimos conectarnos para cargar los planes. Intenta de nuevo.",
    );
  });

  it("simula respuesta JSON inválida en GET /api/plans con MSW", async () => {
    server.use(plansInvalidJsonHandler());
    await expect(fetchPlansApi()).rejects.toThrow(
      "No pudimos cargar los planes en este momento. Intenta de nuevo.",
    );
  });

  it("simula datos inválidos en GET /api/plans con MSW", async () => {
    server.use(plansInvalidDataHandler());
    await expect(fetchPlansApi()).rejects.toThrow(
      "Los datos de planes recibidos no son válidos. Intenta de nuevo.",
    );
  });
});
