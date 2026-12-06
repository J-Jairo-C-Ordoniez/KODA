import { Prisma } from "@prisma/client";

const CONNECTION_ERROR_PATTERNS = [
  "connection terminated",
  "connection timeout",
  "econnrefused",
  "etimedout",
  "enotfound",
  "econnreset",
  "can't reach database server",
];

const PRISMA_CONNECTION_CODES = new Set(["P1001", "P1002", "P1008", "P1017"]);

export function isDatabaseConnectionError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientInitializationError) {
    return true;
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    PRISMA_CONNECTION_CODES.has(error.code)
  ) {
    return true;
  }

  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    if (CONNECTION_ERROR_PATTERNS.some((pattern) => message.includes(pattern))) {
      return true;
    }

    const cause = (error as { cause?: unknown }).cause;
    if (cause instanceof Error) {
      const causeMessage = cause.message.toLowerCase();
      if (
        CONNECTION_ERROR_PATTERNS.some((pattern) =>
          causeMessage.includes(pattern)
        )
      ) {
        return true;
      }
    }
  }

  return false;
}
