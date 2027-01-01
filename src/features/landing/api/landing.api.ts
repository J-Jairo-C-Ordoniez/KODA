import { z } from "zod";

export interface Plan {
  planId: string;
  name: string;
  description: string;
  price: number;
  interval: string;
  feature: string[];
}

const planSchema = z.object({
  planId: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  price: z
    .union([z.number(), z.string()])
    .transform((value) => (typeof value === "string" && value.trim() === "" ? Number.NaN : Number(value)))
    .refine((value) => Number.isFinite(value) && value >= 0, {
      message: "Precio inválido",
    }),
  interval: z.string().min(1),
  feature: z.array(z.string()),
});

const apiPlansSuccessSchema = z.object({
  success: z.literal(true),
  data: z.array(planSchema),
});

const apiPlansErrorSchema = z.object({
  success: z.literal(false),
  error: z.string().optional(),
  code: z.string().optional(),
  requestId: z.string().optional(),
});

export default async function fetchPlansApi(): Promise<Plan[]> {
  let response: Response;

  try {
    response = await fetch("/api/plans", { cache: "no-store" });
  } catch {
    throw new Error("No pudimos conectarnos para cargar los planes. Intenta de nuevo.");
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("No pudimos cargar los planes en este momento. Intenta de nuevo.");
  }

  const errorResult = apiPlansErrorSchema.safeParse(payload);
  if (!response.ok || errorResult.success) {
    const message =
      errorResult.success && errorResult.data.error
        ? errorResult.data.error
        : "No pudimos cargar los planes en este momento.";
    throw new Error(message);
  }

  const successResult = apiPlansSuccessSchema.safeParse(payload);
  if (!successResult.success) {
    throw new Error("Los datos de planes recibidos no son válidos. Intenta de nuevo.");
  }

  return successResult.data.data.map((plan) => ({
    planId: plan.planId,
    name: plan.name,
    description: plan.description,
    price: Number(plan.price),
    interval: plan.interval,
    feature: plan.feature,
  }));
}
