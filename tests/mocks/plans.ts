import { http, HttpResponse } from "msw";
import type { Plan } from "@/features/landing/api/landing.api";

export const PLANS_ENDPOINT = "*/api/plans";

export const mockPlans: Plan[] = [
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

export const plansSuccessHandler = (plans: Plan[] = mockPlans) =>
  http.get(PLANS_ENDPOINT, () =>
    HttpResponse.json({
      success: true,
      data: plans,
    }),
  );

export const plansEmptyHandler = () =>
  http.get(PLANS_ENDPOINT, () =>
    HttpResponse.json({
      success: true,
      data: [],
    }),
  );

export const plansHttpErrorHandler = (
  status = 500,
  error = "Error interno del servidor.",
) =>
  http.get(PLANS_ENDPOINT, () =>
    HttpResponse.json(
      {
        success: false,
        error,
        code: `HTTP_${status}`,
      },
      { status },
    ),
  );

export const plansNetworkErrorHandler = () =>
  http.get(PLANS_ENDPOINT, () => HttpResponse.error());

export const plansInvalidJsonHandler = () =>
  http.get(
    PLANS_ENDPOINT,
    () =>
      new HttpResponse("{invalid-json", {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
  );

export const plansInvalidDataHandler = (
  payload: unknown = {
    success: true,
    data: [{ planId: "", name: "", price: -10 }],
  },
) => http.get(PLANS_ENDPOINT, () => HttpResponse.json(payload));
