import authService from "@/backend/crossCutting/auth/services/auth.service";
import { apiResponse } from "@/backend/utils/apiResponse";
import {
  checkRateLimit,
  consumeRateLimit,
  resetRateLimit,
} from "@/backend/utils/rateLimiter";
import {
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

  async requestReset(data: { email: string }) {
    try {
      const result = await authService.requestPasswordReset(data.email);
      return apiResponse.success(result);
    } catch (error: any) {
      return apiResponse.error(error.message || 'Error al solicitar código', 400);
    }
  },

  async verifyCode(data: { email: string; code: string }) {
    const rateKey = `reset-verify:${(data.email ?? "").trim().toLowerCase()}`;
    const rateStatus = checkRateLimit(rateKey, RESET_VERIFY_LIMIT);
    if (!rateStatus.allowed) {
      return apiResponse.error(
        "Demasiados intentos de verificación. Espera unos minutos antes de intentar de nuevo.",
        429
      );
    }

    try {
      const result = await authService.verifyResetCode(data.email, data.code);
      resetRateLimit(rateKey);
      return apiResponse.success(result);
    } catch (error: any) {
      consumeRateLimit(rateKey, RESET_VERIFY_LIMIT);
      return apiResponse.error(error.message || 'Error al verificar código', 400);
    }
  },

  async resetPassword(data: { email: string; password: string }) {
    try {
      const result = await authService.resetPassword(data.email, data.password);
      return apiResponse.success(result);
    } catch (error: any) {
      return apiResponse.error(error.message || 'Error al restablecer contraseña', 400);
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
    const rateStatus = checkRateLimit(rateKey, RESET_VERIFY_LIMIT);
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
      resetRateLimit(rateKey);
      return apiResponse.success(result);
    } catch (error: unknown) {
      consumeRateLimit(rateKey, RESET_VERIFY_LIMIT);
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
    const rateStatus = checkRateLimit(rateKey, EMAIL_RESEND_LIMIT);
    if (!rateStatus.allowed) {
      return apiResponse.error(
        "Espera unos minutos antes de solicitar otro código.",
        429
      );
    }

    try {
      consumeRateLimit(rateKey, EMAIL_RESEND_LIMIT);
      const result = await authService.resendVerificationCode(parsed.data.email);
      return apiResponse.success(result);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "No pudimos reenviar el código.";
      return apiResponse.error(message, 400);
    }
  }
};

export default authController;