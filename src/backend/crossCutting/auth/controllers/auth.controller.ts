import authService from "@/backend/crossCutting/auth/services/auth.service";
import { apiResponse } from "@/backend/utils/apiResponse";
import { AppError } from "@/backend/utils/appError";
import { isDatabaseConnectionError } from "@/backend/utils/dbError";
import {
  checkRateLimit,
  consumeRateLimit,
  resetRateLimit,
} from "@/backend/utils/rateLimiter";
import {
  forgotPasswordRequestSchema,
  forgotPasswordResetSchema,
  forgotPasswordVerifySchema,
  resendVerificationSchema,
  verifyEmailSchema,
} from "@/features/auth/schemas/auth.schemas";

const RESET_VERIFY_LIMIT = {
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000,
};

const EMAIL_RESEND_LIMIT = {
  maxAttempts: 3,
  windowMs: 10 * 60 * 1000,
};

const authController = {
  async register(data: { email: string; password: string; name: string; role: string }) {
    try {
      const user = await authService.registerUser(data.email, data.password, data.name, data.role);
      return apiResponse.success(user, 201);
    } catch (error: any) {
      return apiResponse.error(error.message || 'Error al registrar usuario', 400);
    }
  },

  async requestReset(data: unknown) {
    const parsed = forgotPasswordRequestSchema.safeParse(data);
    if (!parsed.success) {
      return apiResponse.error(
        parsed.error.issues[0]?.message || "Correo electrónico inválido.",
        400,
        { code: "VALIDATION_ERROR" }
      );
    }

    const rateKey = `reset-request:${parsed.data.email}`;
    const rateStatus = await checkRateLimit(rateKey, EMAIL_RESEND_LIMIT);
    if (!rateStatus.allowed) {
      return apiResponse.error(
        "Espera unos minutos antes de solicitar otro código de recuperación.",
        429
      );
    }

    try {
      await consumeRateLimit(rateKey, EMAIL_RESEND_LIMIT);
      const result = await authService.requestPasswordReset(parsed.data.email);
      return apiResponse.success(result);
    } catch (error: unknown) {
      if (isDatabaseConnectionError(error)) {
        const requestId = crypto.randomUUID();
        console.warn("[DB_CONNECTION_UNAVAILABLE]", {
          requestId,
          context: "requestReset",
          message: error instanceof Error ? error.message : String(error),
        });
        return apiResponse.error(
          "No pudimos conectarnos con el servidor en este momento. Verifica tu conexión o intenta de nuevo.",
          503,
          { requestId }
        );
      }

      if (error instanceof AppError) {
        return apiResponse.error(error.message, error.status, {
          code: error.code,
        });
      }

      const message =
        error instanceof Error ? error.message : "Error al solicitar código";
      return apiResponse.error(message, 400);
    }
  },

  async verifyCode(data: unknown) {
    const parsed = forgotPasswordVerifySchema.safeParse(data);
    if (!parsed.success) {
      return apiResponse.error(
        parsed.error.issues[0]?.message || "Datos de verificación inválidos.",
        400,
        { code: "VALIDATION_ERROR" }
      );
    }

    const rateKey = `reset-verify:${parsed.data.email}`;
    const rateStatus = await checkRateLimit(rateKey, RESET_VERIFY_LIMIT);
    if (!rateStatus.allowed) {
      return apiResponse.error(
        "Demasiados intentos de verificación. Espera unos minutos antes de intentar de nuevo.",
        429
      );
    }

    try {
      const result = await authService.verifyResetCode(
        parsed.data.email,
        parsed.data.code
      );
      await resetRateLimit(rateKey);
      return apiResponse.success(result);
    } catch (error: unknown) {
      if (isDatabaseConnectionError(error)) {
        const requestId = crypto.randomUUID();
        console.warn("[DB_CONNECTION_UNAVAILABLE]", {
          requestId,
          context: "verifyCode",
          message: error instanceof Error ? error.message : String(error),
        });
        return apiResponse.error(
          "No pudimos conectarnos con el servidor en este momento. Verifica tu conexión o intenta de nuevo.",
          503,
          { requestId }
        );
      }

      if (error instanceof AppError) {
        return apiResponse.error(error.message, error.status, {
          code: error.code,
        });
      }

      await consumeRateLimit(rateKey, RESET_VERIFY_LIMIT);
      const message =
        error instanceof Error ? error.message : "Error al verificar código";
      return apiResponse.error(message, 400);
    }
  },

  async resetPassword(data: unknown) {
    const parsed = forgotPasswordResetSchema.safeParse(data);
    if (!parsed.success) {
      return apiResponse.error(
        parsed.error.issues[0]?.message || "Datos inválidos para restablecer la contraseña.",
        400,
        { code: "VALIDATION_ERROR" }
      );
    }

    const rateKey = `reset-submit:${parsed.data.email}`;
    const rateStatus = await checkRateLimit(rateKey, RESET_VERIFY_LIMIT);
    if (!rateStatus.allowed) {
      return apiResponse.error(
        "Demasiados intentos. Espera unos minutos antes de intentar de nuevo.",
        429
      );
    }

    try {
      const result = await authService.resetPassword(
        parsed.data.email,
        parsed.data.code,
        parsed.data.password
      );
      await resetRateLimit(rateKey);
      return apiResponse.success(result);
    } catch (error: unknown) {
      if (isDatabaseConnectionError(error)) {
        const requestId = crypto.randomUUID();
        console.warn("[DB_CONNECTION_UNAVAILABLE]", {
          requestId,
          context: "resetPassword",
          message: error instanceof Error ? error.message : String(error),
        });
        return apiResponse.error(
          "No pudimos conectarnos con el servidor en este momento. Verifica tu conexión o intenta de nuevo.",
          503,
          { requestId }
        );
      }

      if (error instanceof AppError) {
        return apiResponse.error(error.message, error.status, {
          code: error.code,
        });
      }

      await consumeRateLimit(rateKey, RESET_VERIFY_LIMIT);
      const message =
        error instanceof Error
          ? error.message
          : "Error al restablecer contraseña";
      return apiResponse.error(message, 400);
    }
  },

  async verifyEmail(data: unknown) {
    const parsed = verifyEmailSchema.safeParse(data);
    if (!parsed.success) {
      return apiResponse.error(
        parsed.error.issues[0]?.message || "Datos de verificación inválidos.",
        400
      );
    }

    const rateKey = `email-verify:${parsed.data.email}`;
    const rateStatus = await checkRateLimit(rateKey, RESET_VERIFY_LIMIT);
    if (!rateStatus.allowed) {
      return apiResponse.error(
        "Demasiados intentos de verificación. Espera unos minutos antes de intentar de nuevo.",
        429
      );
    }

    try {
      const result = await authService.verifyEmailCode(
        parsed.data.email,
        parsed.data.code
      );
      await resetRateLimit(rateKey);
      return apiResponse.success(result);
    } catch (error: unknown) {
      if (isDatabaseConnectionError(error)) {
        const requestId = crypto.randomUUID();
        console.warn("[DB_CONNECTION_UNAVAILABLE]", {
          requestId,
          context: "verifyEmail",
          message: error instanceof Error ? error.message : String(error),
        });
        return apiResponse.error(
          "No pudimos conectarnos con el servidor en este momento. Verifica tu conexión o intenta de nuevo.",
          503,
          { requestId }
        );
      }

      await consumeRateLimit(rateKey, RESET_VERIFY_LIMIT);
      const message =
        error instanceof Error ? error.message : "No pudimos verificar el código.";
      return apiResponse.error(message, 400);
    }
  },

  async resendVerification(data: unknown) {
    const parsed = resendVerificationSchema.safeParse(data);
    if (!parsed.success) {
      return apiResponse.error(
        parsed.error.issues[0]?.message || "Correo electrónico inválido.",
        400
      );
    }

    const rateKey = `email-resend:${parsed.data.email}`;
    const rateStatus = await checkRateLimit(rateKey, EMAIL_RESEND_LIMIT);
    if (!rateStatus.allowed) {
      return apiResponse.error(
        "Espera unos minutos antes de solicitar otro código.",
        429
      );
    }

    try {
      await consumeRateLimit(rateKey, EMAIL_RESEND_LIMIT);
      const result = await authService.resendVerificationCode(parsed.data.email);
      return apiResponse.success(result);
    } catch (error: unknown) {
      if (isDatabaseConnectionError(error)) {
        const requestId = crypto.randomUUID();
        console.warn("[DB_CONNECTION_UNAVAILABLE]", {
          requestId,
          context: "resendVerification",
          message: error instanceof Error ? error.message : String(error),
        });
        return apiResponse.error(
          "No pudimos conectarnos con el servidor en este momento. Verifica tu conexión o intenta de nuevo.",
          503,
          { requestId }
        );
      }

      const message =
        error instanceof Error ? error.message : "No pudimos reenviar el código.";
      return apiResponse.error(message, 400);
    }
  }
};

export default authController;