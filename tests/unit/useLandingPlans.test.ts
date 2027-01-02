import { describe, expect, it, vi } from "vitest";
import { delay, http, HttpResponse } from "msw";
import { renderHook, waitFor } from "@testing-library/react";
import useLandingPlans from "@/features/landing/hooks/useLandingPlans";
import {
  LandingPlansProvider,
  useLandingPlansContext,
} from "@/features/landing/context/LandingPlansContext";
import {
  mockPlans,
  PLANS_ENDPOINT,
  plansEmptyHandler,
  plansHttpErrorHandler,
  plansNetworkErrorHandler,
} from "../mocks/plans";
import { server } from "../mocks/server";

describe("useLandingPlans y LandingPlansContext", () => {
  it("inicia en estado de carga y resuelve los planes correctamente", async () => {
    server.use(
      http.get(PLANS_ENDPOINT, async () => {
        await delay(30);
        return HttpResponse.json({ success: true, data: mockPlans });
      }),
    );

    const { result } = renderHook(() => useLandingPlansContext(), {
      wrapper: LandingPlansProvider,
    });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.plans).toEqual([]);
    expect(result.current.error).toBeNull();
    expect(result.current.hasConfirmedNoPlans).toBe(false);
    expect(result.current.showPlansLink).toBe(true);

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.plans).toEqual(mockPlans);
    expect(result.current.error).toBeNull();
    expect(result.current.hasConfirmedNoPlans).toBe(false);
    expect(result.current.showPlansLink).toBe(true);
  });

  it("marca hasConfirmedNoPlans y oculta showPlansLink solo cuando la API confirma data: []", async () => {
    server.use(plansEmptyHandler());

    const { result } = renderHook(() => useLandingPlansContext(), {
      wrapper: LandingPlansProvider,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.plans).toEqual([]);
    expect(result.current.error).toBeNull();
    expect(result.current.hasConfirmedNoPlans).toBe(true);
    expect(result.current.showPlansLink).toBe(false);
  });

  it("no confunde un error HTTP con ausencia de planes", async () => {
    server.use(plansHttpErrorHandler(500, "Fallo interno"));

    const { result } = renderHook(() => useLandingPlansContext(), {
      wrapper: LandingPlansProvider,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.plans).toEqual([]);
    expect(result.current.error).toBe("Fallo interno");
    expect(result.current.hasConfirmedNoPlans).toBe(false);
    expect(result.current.showPlansLink).toBe(true);
  });

  it("gestiona error de conexión en useLandingPlans", async () => {
    server.use(plansNetworkErrorHandler());

    const { result } = renderHook(() => useLandingPlans());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.plans).toEqual([]);
    expect(result.current.error).toBe(
      "No pudimos conectarnos para cargar los planes. Intenta de nuevo.",
    );
  });

  it("lanza error si useLandingPlansContext se usa fuera de LandingPlansProvider", () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => renderHook(() => useLandingPlansContext())).toThrow(
      "useLandingPlansContext debe usarse dentro de LandingPlansProvider",
    );

    consoleErrorSpy.mockRestore();
  });
});
