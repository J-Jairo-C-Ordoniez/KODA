import { apiResponse } from '@/backend/utils/apiResponse';
import { handleApiError } from '@/backend/utils/handleApiError';
import {
  createSaleSchema,
  extractSalesFieldErrors,
} from '@/features/dashboard/business/schemas/sales.schemas';
import { PaymentMethod } from '@prisma/client';
import salesService from '../services/sales.service';
import { PaginationOptions } from '../repositories/sales.repository';

const salesController = {
  async createSale(data: unknown, tenantId: string, userId: string) {
    const parseResult = createSaleSchema.safeParse(data);
    if (!parseResult.success) {
      const details = extractSalesFieldErrors(parseResult.error);
      const firstMessage =
        parseResult.error.issues[0]?.message || 'Datos de venta inválidos.';
      return apiResponse.error(firstMessage, 400, {
        code: 'VALIDATION_ERROR',
        details,
      });
    }

    try {
      const saleData = parseResult.data;
      const sale = await salesService.registerSale(tenantId, userId, {
        items: saleData.items,
        customerId: saleData.customerId || undefined,
        paymentMethod: saleData.paymentMethod as PaymentMethod,
        notes: saleData.notes?.trim() || undefined,
      });
      return apiResponse.success(sale, 201);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async getSales(tenantId: string, pagination?: PaginationOptions) {
    try {
      const sales = await salesService.getAllSales(tenantId, pagination);
      return apiResponse.success(sales);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },

  async getSalesByUser(tenantId: string, userId: string, pagination?: PaginationOptions) {
    try {
      const sales = await salesService.getSalesByUser(tenantId, userId, pagination);
      return apiResponse.success(sales);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  },
};

export default salesController;
