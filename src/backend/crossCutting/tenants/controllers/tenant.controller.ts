import tenantService from "../services/tenant.service";
import { apiResponse } from "@/backend/utils/apiResponse";
import { AppError } from "@/backend/utils/appError";
import { isDatabaseConnectionError } from "@/backend/utils/dbError";
import {
  normalizeColombianWhatsApp,
  registerSchema,
} from "@/features/auth/schemas/auth.schemas";

const tenantController = {
  async registerBusiness(data: unknown) {
    const parsed = registerSchema.safeParse(data);
    if (!parsed.success) {
      const details: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!details[key]) details[key] = [];
        details[key].push(issue.message);
      }
      const firstMessage =
        parsed.error.issues[0]?.message || "Datos de registro inválidos.";
      return apiResponse.error(firstMessage, 400, {
        code: "VALIDATION_ERROR",
        details,
      });
    }

    try {
      const tenant = await tenantService.registerBusiness({
        ...parsed.data,
        whatsApp: normalizeColombianWhatsApp(parsed.data.whatsApp),
      });
      return apiResponse.success(tenant, 201);
    } catch (error: unknown) {
      if (error instanceof AppError) {
        return apiResponse.error(error.message, error.status, {
          code: error.code,
          details: error.details,
        });
      }

      const requestId = crypto.randomUUID();
      if (isDatabaseConnectionError(error)) {
        console.warn("[DB_CONNECTION_UNAVAILABLE]", {
          requestId,
          context: "registerBusiness",
          message: error instanceof Error ? error.message : String(error),
        });
        return apiResponse.error(
          "No pudimos conectarnos con el servidor en este momento. Verifica tu conexión o intenta de nuevo.",
          503,
          { requestId }
        );
      }

      console.error("[REGISTER_BUSINESS_ERROR]", { requestId, error });
      return apiResponse.error(
        "Ocurrió un error inesperado al registrar el negocio.",
        500,
        { code: "INTERNAL_ERROR", requestId }
      );
    }
  },

  async countAllTenants() {
    try {
      const count = await tenantService.countAllTenants();
      return apiResponse.success({ count });
    } catch (error: any) {
      return apiResponse.error(error.message || "Error al contar negocios", 500);
    }
  },

  async countActiveTenants() {
    try {
      const count = await tenantService.countActiveTenants();
      return apiResponse.success({ count });
    } catch (error: any) {
      return apiResponse.error(error.message || "Error al contar negocios activos", 500);
    }
  },

  async countSuspendedTenants() {
    try {
      const count = await tenantService.countSuspendedTenants();
      return apiResponse.success({ count });
    } catch (error: any) {
      return apiResponse.error(error.message || "Error al contar negocios suspendidos", 500);
    }
  },

  async getMonthlyIncomes() {
    try {
      const incomes = await tenantService.getMonthlyIncomes();
      return apiResponse.success(incomes);
    } catch (error: any) {
      return apiResponse.error(error.message || "Error al obtener ingresos mensuales", 500);
    }
  },

  async getOnboardingHealth() {
    try {
      const health = await tenantService.getOnboardingHealth();
      return apiResponse.success(health);
    } catch (error: any) {
      return apiResponse.error(error.message || "Error al obtener salud del onboarding", 500);
    }
  },

  async getMonthlyChurnCount() {
    try {
      const churn = await tenantService.getMonthlyChurnCount();
      return apiResponse.success(churn);
    } catch (error: any) {
      return apiResponse.error(error.message || "Error al obtener tasa de abandono mensual", 500);
    }
  },

  async getChurnRate() {
    try {
      const rate = await tenantService.getChurnRate();
      return apiResponse.success(rate);
    } catch (error: any) {
      return apiResponse.error(error.message || "Error al obtener tasa de churn", 500);
    }
  },

  async getAllTenants() {
    try {
      const tenants = await tenantService.getAllTenants();
      return apiResponse.success(tenants);
    } catch (error: any) {
      return apiResponse.error(error.message || "Error al obtener negocios", 500);
    }
  },

  async getTenantsFiltered(search?: string | null, status?: string | null) {
    try {
      const tenants = await tenantService.getTenantsFiltered(search || undefined, status || undefined);
      return apiResponse.success(tenants);
    } catch (error: any) {
      return apiResponse.error(error.message || "Error al buscar negocios", 500);
    }
  },

  async getTenantBySlug(slug: string) {
    try {
      const tenant = await tenantService.getTenantBySlug(slug);
      return apiResponse.success(tenant);
    } catch (error: any) {
      return apiResponse.error(error.message || "Negocio no encontrado", 404);
    }
  },

  async updateTenantStatus(tenantId: string, status: string) {
    try {
      const tenant = await tenantService.updateTenantStatus(tenantId, status);
      return apiResponse.success(tenant);
    } catch (error: any) {
      return apiResponse.error(error.message || "Error al actualizar estado del negocio", 500);
    }
  }
};

export default tenantController;