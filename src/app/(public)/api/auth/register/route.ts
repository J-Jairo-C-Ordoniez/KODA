import { NextRequest, NextResponse } from "next/server";
import tenantController from "@/backend/crossCutting/tenants/controllers/tenant.controller";
import { apiResponse } from "@/backend/utils/apiResponse";
import {
  checkRateLimit,
  consumeRateLimit,
} from "@/backend/utils/rateLimiter";

const REGISTER_RATE_LIMIT = {
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000,
};

const MAX_REGISTER_BODY_BYTES = 8 * 1024;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

// ─── POST /api/auth/register — Public: register a new business tenant ─────────
export async function POST(req: NextRequest): Promise<NextResponse> {
  const ip = getClientIp(req);
  const rateKey = `register:ip:${ip}`;
  const rateStatus = await checkRateLimit(rateKey, REGISTER_RATE_LIMIT);

  if (!rateStatus.allowed) {
    console.warn("[REGISTER_RATE_LIMITED]", { ip });
    const retryAfterSeconds = Math.max(
      Math.ceil((rateStatus.resetAt - Date.now()) / 1000),
      1
    );
    const res = apiResponse.error(
      "Demasiados intentos de registro. Espera unos minutos antes de volver a intentar.",
      429
    );
    res.headers.set("Retry-After", String(retryAfterSeconds));
    return res;
  }

  const contentType = req.headers.get("content-type") ?? "";
  if (contentType && !contentType.toLowerCase().includes("application/json")) {
    return apiResponse.error("Tipo de contenido no soportado. Usa application/json.", 415, {
      code: "INVALID_JSON",
    });
  }

  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > MAX_REGISTER_BODY_BYTES) {
      return apiResponse.error("El tamaño de la solicitud excede el límite permitido.", 413, {
        code: "BAD_REQUEST",
      });
    }
  }

  let rawBody: string;
  try {
    rawBody = await req.text();
  } catch {
    return apiResponse.error("No pudimos leer el cuerpo de la solicitud.", 400, {
      code: "INVALID_JSON",
    });
  }

  if (!rawBody.trim()) {
    return apiResponse.error("El cuerpo de la solicitud no puede estar vacío.", 400, {
      code: "INVALID_JSON",
    });
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_REGISTER_BODY_BYTES) {
    return apiResponse.error("El tamaño de la solicitud excede el límite permitido.", 413, {
      code: "BAD_REQUEST",
    });
  }

  let data: unknown;
  try {
    data = JSON.parse(rawBody);
  } catch {
    return apiResponse.error("Cuerpo de la solicitud inválido.", 400, {
      code: "INVALID_JSON",
    });
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return apiResponse.error("La estructura del cuerpo JSON es inválida.", 400, {
      code: "INVALID_JSON",
    });
  }

  await consumeRateLimit(rateKey, REGISTER_RATE_LIMIT);

  return tenantController.registerBusiness(data);
}
