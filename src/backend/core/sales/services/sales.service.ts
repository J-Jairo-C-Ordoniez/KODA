import salesRepository, { PaginationOptions } from '../repositories/sales.repository';
import customerService from '@/backend/core/customers/services/customer.service';
import { FinancePeriod, SalesHistoryPeriod } from '@/backend/utils/dateRange';
import { CreateSaleDTO } from '../types';

export { type CreateSaleDTO } from '../types';

const salesService = {
  async registerSale(tenantId: string, userId: string, saleData: CreateSaleDTO) {
    return salesRepository.registerSale({
      tenantId,
      userId,
      customerId: saleData.customerId,
      paymentMethod: saleData.paymentMethod,
      notes: saleData.notes,
      items: saleData.items,
    });
  },

  async getAllSales(tenantId: string, pagination?: PaginationOptions) {
    return salesRepository.getSalesByTenant(tenantId, pagination);
  },

  async getSalesByUser(tenantId: string, userId: string, pagination?: PaginationOptions) {
    return salesRepository.getSalesByUser(tenantId, userId, pagination);
  },

  async getSalesToday(tenantId?: string) {
    if (!tenantId) {
      return {
        totalRevenue: 0,
        totalOrders: 0,
        cashRevenue: 0,
        transferRevenue: 0,
        debtRevenue: 0,
        cashOrders: 0,
        transferOrders: 0,
        debtOrders: 0,
      };
    }
    return salesRepository.getSalesToday(tenantId);
  },

  async getSalesMonth(tenantId?: string, period: FinancePeriod = 'current_month') {
    if (!tenantId) {
      return {
        totalRevenue: 0,
        totalOrders: 0,
        cashRevenue: 0,
        transferRevenue: 0,
        debtRevenue: 0,
        cashOrders: 0,
        transferOrders: 0,
        debtOrders: 0,
        periodLabel: 'Este mes',
      };
    }
    return salesRepository.getSalesMonth(tenantId, period);
  },

  async getSalesHistoryByPeriod(
    tenantId: string,
    period: SalesHistoryPeriod = 'today',
    pagination?: PaginationOptions
  ) {
    return salesRepository.getSalesHistoryByPeriod(tenantId, period, pagination);
  },

  async getProfitMonth(tenantId?: string, period: FinancePeriod = 'current_month') {
    if (!tenantId) {
      return {
        totalRevenue: 0,
        knownRevenue: 0,
        unknownRevenue: 0,
        uncostedRevenuePercent: 0,
        totalCost: 0,
        totalDiscounts: 0,
        totalProfit: 0,
        margin: 0,
        itemsWithoutCost: 0,
        isPartial: false,
      };
    }
    return salesRepository.getProfitMonth(tenantId, period);
  },

  async getSalesTrend(tenantId?: string, days: 7 | 30 = 30) {
    if (!tenantId) return [];
    return salesRepository.getSalesTrend(tenantId, days);
  },

  async getSalesTodayItems(tenantId?: string) {
    if (!tenantId) return { totalItems: 0 };
    return salesRepository.getSalesTodayItems(tenantId);
  },

  async getTeamTodaySummary(tenantId?: string) {
    if (!tenantId) return [];
    return salesRepository.getTeamTodaySummary(tenantId);
  },

  async getPaymentsToday(tenantId?: string) {
    if (!tenantId) {
      return {
        totalRevenue: 0,
        totalPayments: 0,
        cashRevenue: 0,
        transferRevenue: 0,
      };
    }
    return customerService.getPaymentsToday(tenantId);
  },
};

export default salesService;
