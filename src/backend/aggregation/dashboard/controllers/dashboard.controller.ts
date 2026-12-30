import { z } from 'zod';
import { apiResponse } from '@/backend/utils/apiResponse';
import { handleApiError } from '@/backend/utils/handleApiError';
import dashboardService from '../services/dashboard.service';

const generalQuerySchema = z.object({
  trendDays: z.enum(['7', '30']).optional().default('30'),
});

const financesQuerySchema = z.object({
  period: z
    .enum(['current_month', 'previous_month'])
    .optional()
    .default('current_month'),
});

const inventoryQuerySchema = z.object({
  period: z
    .enum(['last_30_days', 'previous_month', 'all_time'])
    .optional()
    .default('last_30_days'),
});

const salesHistoryQuerySchema = z.object({
  period: z
    .enum(['today', 'last_7_days', 'current_month'])
    .optional()
    .default('today'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

const dashboardController = {
  async getSidebarStats(tenantId: string) {
    try {
      const stats = await dashboardService.getSidebarStats(tenantId);
      return apiResponse.success(stats);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getGeneralStats(tenantId: string, query?: { trendDays?: string | null }) {
    try {
      const parsed = generalQuerySchema.parse({
        trendDays: query?.trendDays ?? undefined,
      });
      const days = parsed.trendDays === '7' ? 7 : 30;
      const stats = await dashboardService.getGeneralStats(tenantId, days);
      return apiResponse.success(stats);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getFinanceStats(tenantId: string, query?: { period?: string | null }) {
    try {
      const parsed = financesQuerySchema.parse({
        period: query?.period ?? undefined,
      });
      const stats = await dashboardService.getFinanceStats(tenantId, parsed.period);
      return apiResponse.success(stats);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getInventoryStats(tenantId: string, query?: { period?: string | null }) {
    try {
      const parsed = inventoryQuerySchema.parse({
        period: query?.period ?? undefined,
      });
      const stats = await dashboardService.getInventoryStats(tenantId, parsed.period);
      return apiResponse.success(stats);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getSalesHistoryStats(
    tenantId: string,
    query?: { period?: string | null; page?: string | null; limit?: string | null }
  ) {
    try {
      const parsed = salesHistoryQuerySchema.parse({
        period: query?.period ?? undefined,
        page: query?.page ?? undefined,
        limit: query?.limit ?? undefined,
      });
      const stats = await dashboardService.getSalesHistoryStats(
        tenantId,
        parsed.period,
        parsed.page,
        parsed.limit
      );
      return apiResponse.success(stats);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getPaymentsHistoryStats(
    tenantId: string,
    query?: { period?: string | null; page?: string | null; limit?: string | null }
  ) {
    try {
      const parsed = salesHistoryQuerySchema.parse({
        period: query?.period ?? undefined,
        page: query?.page ?? undefined,
        limit: query?.limit ?? undefined,
      });
      const stats = await dashboardService.getPaymentsHistoryStats(
        tenantId,
        parsed.period,
        parsed.page,
        parsed.limit
      );
      return apiResponse.success(stats);
    } catch (error) {
      return handleApiError(error);
    }
  },
};

export default dashboardController;
