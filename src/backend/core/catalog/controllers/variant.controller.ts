import { apiResponse } from '@/backend/utils/apiResponse';
import { handleApiError } from '@/backend/utils/handleApiError';
import {
  createVariantSchema,
  extractZodFieldErrors,
  updateVariantSchema,
} from '@/features/dashboard/business/schemas/catalog.schemas';
import variantService from '../services/variant.service';

const variantController = {
  async getAllVariants(
    tenantId: string,
    includeCost = true,
    pagination?: {
      page?: number;
      limit?: number;
      productId?: string;
      categoryId?: string;
      search?: string;
      activeOnly?: boolean;
    }
  ) {
    try {
      if (
        pagination?.page ||
        pagination?.limit ||
        pagination?.productId ||
        pagination?.categoryId ||
        pagination?.search ||
        pagination?.activeOnly
      ) {
        const rawPage = Number(pagination.page ?? 1);
        const rawLimit = Number(pagination.limit ?? 12);
        const page = Number.isFinite(rawPage) ? Math.max(1, Math.floor(rawPage)) : 1;
        const limit = Number.isFinite(rawLimit) ? Math.min(48, Math.max(1, Math.floor(rawLimit))) : 12;
        const result = await variantService.getPaginatedVariants(tenantId, {
          page,
          limit,
          productId: pagination.productId,
          categoryId: pagination.categoryId,
          search: pagination.search,
          activeOnly: pagination.activeOnly,
          includeCost,
        });
        return apiResponse.success(result);
      }

      const variants = await variantService.getAllVariants(tenantId, includeCost);
      return apiResponse.success(variants);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async getVariantById(tenantId: string, id: string, includeCost = true) {
    try {
      const variant = await variantService.getVariantById(tenantId, id, includeCost);
      return apiResponse.success(variant);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async createVariant(tenantId: string, data: unknown) {
    const parsed = createVariantSchema.safeParse(data);
    if (!parsed.success) {
      const details = extractZodFieldErrors(parsed.error);
      const firstMessage = parsed.error.issues[0]?.message || 'Datos de variante inválidos.';
      return apiResponse.error(firstMessage, 400, {
        code: 'VALIDATION_ERROR',
        details,
      });
    }

    try {
      const variant = await variantService.createVariant(tenantId, parsed.data);
      return apiResponse.success(variant, 201);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async updateVariant(tenantId: string, id: string, data: unknown, userId?: string | null) {
    const parsed = updateVariantSchema.safeParse(data);
    if (!parsed.success) {
      const details = extractZodFieldErrors(parsed.error);
      const firstMessage = parsed.error.issues[0]?.message || 'Datos de variante inválidos.';
      return apiResponse.error(firstMessage, 400, {
        code: 'VALIDATION_ERROR',
        details,
      });
    }

    try {
      const variant = await variantService.updateVariant(tenantId, id, parsed.data, userId);
      return apiResponse.success(variant);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async deleteVariant(tenantId: string, id: string) {
    try {
      await variantService.deleteVariant(tenantId, id);
      return apiResponse.success({ deleted: true });
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },
};

export default variantController;
