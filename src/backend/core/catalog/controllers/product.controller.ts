import { apiResponse } from '@/backend/utils/apiResponse';
import { handleApiError } from '@/backend/utils/handleApiError';
import {
  createProductSchema,
  extractZodFieldErrors,
  updateProductSchema,
} from '@/features/dashboard/business/schemas/catalog.schemas';
import productService from '../services/product.service';

const productController = {
  async getAllProducts(tenantId: string, includeCost = true, categoryId?: string) {
    try {
      const products = await productService.getAllProducts(tenantId, includeCost, categoryId);
      return apiResponse.success(products);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async getProductById(tenantId: string, id: string, includeCost = true) {
    try {
      const product = await productService.getProductById(tenantId, id, includeCost);
      return apiResponse.success(product);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async createProduct(tenantId: string, data: unknown) {
    const parsed = createProductSchema.safeParse(data);
    if (!parsed.success) {
      const details = extractZodFieldErrors(parsed.error);
      const firstMessage = parsed.error.issues[0]?.message || 'Datos de producto inválidos.';
      return apiResponse.error(firstMessage, 400, {
        code: 'VALIDATION_ERROR',
        details,
      });
    }

    try {
      const product = await productService.createProduct(tenantId, parsed.data);
      return apiResponse.success(product, 201);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async updateProduct(tenantId: string, id: string, data: unknown) {
    const parsed = updateProductSchema.safeParse(data);
    if (!parsed.success) {
      const details = extractZodFieldErrors(parsed.error);
      const firstMessage = parsed.error.issues[0]?.message || 'Datos de producto inválidos.';
      return apiResponse.error(firstMessage, 400, {
        code: 'VALIDATION_ERROR',
        details,
      });
    }

    try {
      const product = await productService.updateProduct(tenantId, id, parsed.data);
      return apiResponse.success(product);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async deleteProduct(tenantId: string, id: string) {
    try {
      await productService.deleteProduct(tenantId, id);
      return apiResponse.success({ deleted: true });
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },
};

export default productController;
