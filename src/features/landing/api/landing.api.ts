export interface Plan {
  planId: string;
  name: string;
  description: string;
  price: number;
  interval: string;
  feature: string[];
}

type ApiPlansResponse =
  | { success: true; data: Plan[] }
  | { success: false; error?: string; code?: string; requestId?: string };

export default async function fetchPlansApi(): Promise<Plan[]> {
  let response: Response;

  try {
    response = await fetch("/api/plans", { cache: "no-store" });
  } catch {
    throw new Error("No pudimos conectarnos para cargar los planes. Intenta de nuevo.");
  }

  let payload: ApiPlansResponse;
  try {
    payload = (await response.json()) as ApiPlansResponse;
  } catch {
    throw new Error("No pudimos cargar los planes en este momento. Intenta de nuevo.");
  }

  if (!response.ok || payload.success === false) {
    const message =
      payload.success === false && payload.error
        ? payload.error
        : "No pudimos cargar los planes en este momento.";
    throw new Error(message);
  }

  return payload.data ?? [];
}
