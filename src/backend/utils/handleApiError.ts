import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

import { apiResponse } from "@/backend/utils/apiResponse";
import { AppError } from "@/backend/utils/appError";

function formatZodDetails(error: ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const field = issue.path.length > 0 ? issue.path.join(".") : "body";
    if (!details[field]) {
      details[field] = [];
    }
    details[field].push(issue.message);
  }

  return details;
}

function handlePrismaError(error: Prisma.PrismaClientKnownRequestError): NextResponse | null {
  switch (error.code) {
    case "P2002":
      return apiResponse.error("Ya existe un registro con ese dato", 409, {
        code: "CONFLICT",
      });
    case "P2025":
      return apiResponse.error("Registro no encontrado", 404, {
        code: "NOT_FOUND",
      });
    case "P2003":
      return apiResponse.error(
        "No se puede completar la operación porque tiene registros asociados",
        409,
        { code: "CONFLICT" }
      );
    default:
      return null;
  }
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return apiResponse.error(error.message, error.status, {
      code: error.code,
      details: error.details,
    });
  }

  if (error instanceof ZodError) {
    return apiResponse.error("Los datos enviados no son válidos", 400, {
      code: "VALIDATION_ERROR",
      details: formatZodDetails(error),
    });
  }

  if (error instanceof SyntaxError) {
    return apiResponse.error("El cuerpo de la solicitud no es un JSON válido", 400, {
      code: "INVALID_JSON",
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const handled = handlePrismaError(error);
    if (handled) return handled;
  }

  const requestId = crypto.randomUUID();
  console.error("[API_ERROR]", { requestId, error });

  return apiResponse.error(
    "Ocurrió un error inesperado. Intenta de nuevo más tarde.",
    500,
    {
      code: "INTERNAL_ERROR",
      requestId,
    }
  );
}
