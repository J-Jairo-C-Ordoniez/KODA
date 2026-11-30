import authService from "@/backend/crossCutting/auth/services/auth.service";
import { apiResponse } from "@/backend/utils/apiResponse";
import {
  checkRateLimit,
  consumeRateLimit,
  resetRateLimit,
} from "@/backend/utils/rateLimiter";

const RESET_VERIFY_LIMIT = {
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000,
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
  }
};

export default authController;