import type {
  RegisterFormValues,
  ResendVerificationValues,
  VerifyEmailFormValues,
} from "@/features/auth/schemas/auth.schemas";

export type ApiAuthResponse<T = unknown> =
  | { success: true; data: T }
  | {
      success: false;
      error?: string;
      code?: string;
      details?: Record<string, string[]>;
      requestId?: string;
    };

export type RegisterFormData = RegisterFormValues;

async function postAuthJson<TResponse>(
  url: string,
  body: unknown,
  messages: {
    network: string;
    parse: string;
    fallback: string;
  }
): Promise<TResponse> {
  let response: Response;

  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(messages.network);
  }

  let payload: ApiAuthResponse<TResponse>;
  try {
    payload = (await response.json()) as ApiAuthResponse<TResponse>;
  } catch {
    throw new Error(messages.parse);
  }

  if (!response.ok || payload.success === false) {
    const message =
      payload.success === false && payload.error
        ? payload.error
        : messages.fallback;
    throw new Error(message);
  }

  return payload.data;
}

export default async function registerBusinessApi(
  formData: RegisterFormData
) {
  return postAuthJson<{
    requiresVerification: boolean;
    email: string;
    tenantId: string;
    slug: string;
  }>("/api/auth/register", formData, {
    network:
      "No pudimos conectarnos para completar el registro. Intenta de nuevo.",
    parse:
      "No pudimos procesar la respuesta del registro en este momento. Intenta de nuevo.",
    fallback: "Ocurrió un error durante el registro.",
  });
}

export async function verifyEmailApi(values: VerifyEmailFormValues) {
  return postAuthJson<{ verified: boolean; alreadyVerified?: boolean }>(
    "/api/auth/verify-email/verify",
    values,
    {
      network:
        "No pudimos conectarnos para verificar tu correo. Intenta de nuevo.",
      parse: "No pudimos procesar la respuesta de verificación.",
      fallback: "No pudimos verificar el código ingresado.",
    }
  );
}

export async function resendVerificationApi(values: ResendVerificationValues) {
  return postAuthJson<{ sent: boolean }>(
    "/api/auth/verify-email/resend",
    values,
    {
      network:
        "No pudimos conectarnos para reenviar el código. Intenta de nuevo.",
      parse: "No pudimos procesar la respuesta del reenvío.",
      fallback: "No pudimos reenviar el código de verificación.",
    }
  );
}
