export type ApiResponse<T> =
  | { success: true; data: T }
  | {
      success: false;
      error?: string;
      code?: string;
      details?: Record<string, string[]>;
      requestId?: string;
    };

export class ApiClientError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: Record<string, string[]>;
  readonly requestId?: string;

  constructor(
    message: string,
    status: number,
    options?: {
      code?: string;
      details?: Record<string, string[]>;
      requestId?: string;
    }
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = options?.code;
    this.details = options?.details;
    this.requestId = options?.requestId;
  }
}

export interface ApiRequestOptions extends RequestInit {
  networkErrorMessage?: string;
  parseErrorMessage?: string;
  fallbackErrorMessage?: string;
}

export async function apiRequest<T>(
  url: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    networkErrorMessage = "No pudimos conectarnos. Verifica tu red e intenta de nuevo.",
    parseErrorMessage = "La respuesta del servidor no tuvo el formato esperado.",
    fallbackErrorMessage = "Ocurrió un error al procesar la solicitud.",
    ...fetchInit
  } = options;

  let response: Response;
  try {
    response = await fetch(url, {
      cache: "no-store",
      ...fetchInit,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiClientError(networkErrorMessage, 0);
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ApiClientError(parseErrorMessage, response.status);
  }

  if (!response.ok || payload.success === false) {
    const message =
      payload.success === false && payload.error
        ? payload.error
        : fallbackErrorMessage;

    throw new ApiClientError(message, response.status, {
      code: payload.success === false ? payload.code : undefined,
      details: payload.success === false ? payload.details : undefined,
      requestId: payload.success === false ? payload.requestId : undefined,
    });
  }

  return payload.data;
}
