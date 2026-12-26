import { apiResponse } from '@/backend/utils/apiResponse';
import { handleApiError } from '@/backend/utils/handleApiError';
import {
  createCategorySchema,
  extractZodFieldErrors,
  updateCategorySchema,
} from '@/features/dashboard/business/schemas/catalog.schemas';
import categoryService from '../services/category.service';

const categoryController = {
  async getAllCategories(tenantId: string) {
    try {
      const categories = await categoryService.getAllCategories(tenantId);
      return apiResponse.success(categories);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async getCategoryById(tenantId: string, id: string) {
    try {
      const category = await categoryService.getCategoryById(tenantId, id);
      return apiResponse.success(category);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async createCategory(tenantId: string, data: unknown) {
    const parsed = createCategorySchema.safeParse(data);
    if (!parsed.success) {
      const details = extractZodFieldErrors(parsed.error);
      const firstMessage = parsed.error.issues[0]?.message || 'Datos de categoría inválidos.';
      return apiResponse.error(firstMessage, 400, {
        code: 'VALIDATION_ERROR',
        details,
      });
    }

    try {
      const category = await categoryService.createCategory(tenantId, parsed.data);
      return apiResponse.success(category, 201);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async updateCategory(tenantId: string, id: string, data: unknown) {
    const parsed = updateCategorySchema.safeParse(data);
    if (!parsed.success) {
      const details = extractZodFieldErrors(parsed.error);
      const firstMessage = parsed.error.issues[0]?.message || 'Datos de categoría inválidos.';
      return apiResponse.error(firstMessage, 400, {
        code: 'VALIDATION_ERROR',
        details,
      });
    }

    try {
      const category = await categoryService.updateCategory(tenantId, id, parsed.data);
      return apiResponse.success(category);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async deleteCategory(tenantId: string, id: string) {
    try {
      await categoryService.deleteCategory(tenantId, id);
      return apiResponse.success({ deleted: true });
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },
};

export default categoryController;
