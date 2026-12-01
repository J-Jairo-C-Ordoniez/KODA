export type LegalDocumentKey = "terms" | "privacy" | "cookies";

export interface PolicySection {
  title: string;
  content: string;
}

export interface PolicyContent {
  lastUpdate: string;
  sections: PolicySection[];
}

export interface Policy {
  title: string;
  content: PolicyContent;
}

type ApiPolicyResponse =
  | { success: true; data: Policy }
  | { success: false; error?: string; code?: string; requestId?: string };

export default async function fetchPolicyApi(documentKey: LegalDocumentKey): Promise<Policy> {
  let response: Response;

  try {
    response = await fetch(`/api/legal/${encodeURIComponent(documentKey)}`, {
      cache: "no-store",
    });
  } catch {
    throw new Error("No pudimos conectarnos para cargar este documento legal. Intenta de nuevo.");
  }

  let payload: ApiPolicyResponse;
  try {
    payload = (await response.json()) as ApiPolicyResponse;
  } catch {
    throw new Error("No pudimos cargar este documento legal en este momento. Intenta de nuevo.");
  }

  if (!response.ok || payload.success === false) {
    const message =
      payload.success === false && payload.error
        ? payload.error
        : "No pudimos cargar este documento legal en este momento.";
    throw new Error(message);
  }

  if (!payload.data) {
    throw new Error("El documento legal no tiene contenido disponible.");
  }

  return payload.data;
}