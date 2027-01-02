import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import fetchPlansApi from "@/features/landing/api/landing.api";
import {
  PLANS_ENDPOINT,
  plansEmptyHandler,
  plansHttpErrorHandler,
  plansInvalidDataHandler,
  plansInvalidJsonHandler,
  plansNetworkErrorHandler,
} from "../mocks/plans";
import { server } from "../mocks/server";

describe("fetchPlansApi — validación de contrato y errores", () => {
  it("normaliza precio en formato string numérico y acepta precio 0", async () => {
    server.use(
      http.get(PLANS_ENDPOINT, () =>
        HttpResponse.json({
          success: true,
          data: [
            {
              planId: "plan-free",
              name: "Gratis",
              description: "Para probar KODA",
              price: 0,
              interval: "mes",
              feature: [],
            },
            {
              planId: "plan-pro",
              name: "Pro",
              description: "Para crecer",
              price: "75000",
              interval: "mensual",
              feature: ["Inventario"],
            },
          ],
        }),
      ),
    );

    const result = await fetchPlansApi();
    expect(result).toEqual([
      {
        planId: "plan-free",
        name: "Gratis",
        description: "Para probar KODA",
        price: 0,
        interval: "mes",
        feature: [],
      },
      {
        planId: "plan-pro",
        name: "Pro",
        description: "Para crecer",
        price: 75000,
        interval: "mensual",
        feature: ["Inventario"],
      },
    ]);
  });

  it("acepta una respuesta válida sin planes (data: [])", async () => {
    server.use(plansEmptyHandler());
    await expect(fetchPlansApi()).resolves.toEqual([]);
  });

  it("usa mensaje por defecto cuando el error HTTP no incluye el campo error", async () => {
    server.use(
      http.get(PLANS_ENDPOINT, () =>
        HttpResponse.json({ success: false }, { status: 500 }),
      ),
    );

    await expect(fetchPlansApi()).rejects.toThrow(
      "No pudimos cargar los planes en este momento.",
    );
  });

  it("trata un payload success: false con status 200 como error", async () => {
    server.use(plansHttpErrorHandler(200, "Consulta rechazada"));
    await expect(fetchPlansApi()).rejects.toThrow("Consulta rechazada");
  });

  it("traduce errores de red a un mensaje legible", async () => {
    server.use(plansNetworkErrorHandler());
    await expect(fetchPlansApi()).rejects.toThrow(
      "No pudimos conectarnos para cargar los planes. Intenta de nuevo.",
    );
  });

  it("gestiona respuestas con JSON inválido", async () => {
    server.use(plansInvalidJsonHandler());
    await expect(fetchPlansApi()).rejects.toThrow(
      "No pudimos cargar los planes en este momento. Intenta de nuevo.",
    );
  });

  it.each([
    ["sin campo success", { data: [] }],
    ["success no literal true", { success: "true", data: [] }],
    ["data nulo", { success: true, data: null }],
    ["data no es arreglo", { success: true, data: {} }],
    [
      "planId vacío",
      {
        success: true,
        data: [
          {
            planId: "",
            name: "Básico",
            description: "Desc",
            price: 1000,
            interval: "mes",
            feature: [],
          },
        ],
      },
    ],
    [
      "name vacío",
      {
        success: true,
        data: [
          {
            planId: "p1",
            name: "",
            description: "Desc",
            price: 1000,
            interval: "mes",
            feature: [],
          },
        ],
      },
    ],
    [
      "description faltante",
      {
        success: true,
        data: [
          {
            planId: "p1",
            name: "Básico",
            price: 1000,
            interval: "mes",
            feature: [],
          },
        ],
      },
    ],
    [
      "price negativo",
      {
        success: true,
        data: [
          {
            planId: "p1",
            name: "Básico",
            description: "Desc",
            price: -1,
            interval: "mes",
            feature: [],
          },
        ],
      },
    ],
    [
      "price cadena vacía",
      {
        success: true,
        data: [
          {
            planId: "p1",
            name: "Básico",
            description: "Desc",
            price: "   ",
            interval: "mes",
            feature: [],
          },
        ],
      },
    ],
    [
      "price no numérico",
      {
        success: true,
        data: [
          {
            planId: "p1",
            name: "Básico",
            description: "Desc",
            price: "gratis",
            interval: "mes",
            feature: [],
          },
        ],
      },
    ],
    [
      "interval vacío",
      {
        success: true,
        data: [
          {
            planId: "p1",
            name: "Básico",
            description: "Desc",
            price: 1000,
            interval: "",
            feature: [],
          },
        ],
      },
    ],
    [
      "feature con elemento no string",
      {
        success: true,
        data: [
          {
            planId: "p1",
            name: "Básico",
            description: "Desc",
            price: 1000,
            interval: "mes",
            feature: [123],
          },
        ],
      },
    ],
  ])("rechaza datos inválidos: %s", async (_label, invalidPayload) => {
    server.use(plansInvalidDataHandler(invalidPayload));
    await expect(fetchPlansApi()).rejects.toThrow(
      "Los datos de planes recibidos no son válidos. Intenta de nuevo.",
    );
  });
});
