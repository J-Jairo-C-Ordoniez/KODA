import salesService from '@/backend/core/sales/services/sales.service';
import customerService from '@/backend/core/customers/services/customer.service';
import inventoryService, { type InventoryPeriod } from '@/backend/core/inventory/services/inventory.service';
import { FinancePeriod, SalesHistoryPeriod, getBogotaPeriodBounds } from '@/backend/utils/dateRange';

const dashboardService = {
  async getSidebarStats(tenantId: string) {
    const [salesToday, debtCustomers, lowStockItems] = await Promise.all([
      salesService.getSalesToday(tenantId),
      customerService.getCustomersWithDebt(tenantId),
      inventoryService.getLowStockItems(tenantId),
    ]);

    return {
      salesToday: {
        totalRevenue: salesToday.totalRevenue,
        totalOrders: salesToday.totalOrders,
      },
      debtCustomers,
      lowStockItems,
    };
  },

  async getGeneralStats(tenantId: string, trendDays: 7 | 30 = 30) {
    const [salesToday, salesTodayItems, paymentsToday, urgentAlerts, teamToday, salesTrend] =
      await Promise.all([
        salesService.getSalesToday(tenantId),
        salesService.getSalesTodayItems(tenantId),
        customerService.getPaymentsToday(tenantId),
        dashboardService.getUrgentAlerts(tenantId),
        salesService.getTeamTodaySummary(tenantId),
        salesService.getSalesTrend(tenantId, trendDays),
      ]);

    const cashIn = salesToday.cashRevenue + paymentsToday.cashRevenue;
    const transferIn = salesToday.transferRevenue + paymentsToday.transferRevenue;

    return {
      salesToday: {
        ...salesToday,
        totalItems: salesTodayItems.totalItems,
      },
      paymentsToday,
      cashFlowToday: {
        totalIn: cashIn + transferIn,
        cashIn,
        transferIn,
      },
      urgentAlerts,
      teamToday,
      salesTrend,
      trendDays,
    };
  },

  async getFinanceStats(tenantId: string, period: FinancePeriod = 'current_month') {
    const bounds = getBogotaPeriodBounds(period);

    const [salesMonth, profitMonth, paymentsCollected, debtCustomers, topDebtors] =
      await Promise.all([
        salesService.getSalesMonth(tenantId, period),
        salesService.getProfitMonth(tenantId, period),
        customerService.getPaymentsInPeriod(tenantId, bounds.start, bounds.end),
        customerService.getCustomersWithDebt(tenantId),
        customerService.getTopDebtors(tenantId),
      ]);

    return {
      period,
      periodLabel: bounds.label,
      salesMonth,
      profitMonth,
      paymentsCollected,
      debtCustomers,
      topDebtors,
    };
  },

  async getInventoryStats(tenantId: string, period: InventoryPeriod = 'last_30_days') {
    return inventoryService.getInventoryDashboardStats(tenantId, period);
  },

  async getSalesHistoryStats(
    tenantId: string,
    period: SalesHistoryPeriod = 'today',
    page = 1,
    limit = 20
  ) {
    return salesService.getSalesHistoryByPeriod(tenantId, period, { page, limit });
  },

  async getPaymentsHistoryStats(
    tenantId: string,
    period: SalesHistoryPeriod = 'today',
    page = 1,
    limit = 20
  ) {
    return customerService.getPaymentsHistoryByPeriod(tenantId, period, { page, limit });
  },

  async getUrgentAlerts(tenantId: string) {
    const [stockCounts, severeDebtsCount] = await Promise.all([
      inventoryService.getLowAndZeroStockCounts(tenantId),
      customerService.getSevereDebtsCount(tenantId),
    ]);

    return {
      zeroStockCount: stockCounts.zeroStockCount,
      lowStockOnlyCount: stockCounts.lowStockOnlyCount,
      criticalStockCount: stockCounts.criticalStockCount,
      severeDebtsCount,
      total: stockCounts.criticalStockCount + severeDebtsCount,
    };
  },
};

export default dashboardService;
