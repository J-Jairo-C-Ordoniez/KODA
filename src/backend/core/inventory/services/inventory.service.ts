import inventoryRepository, { type InventoryPeriod } from '../repositories/inventory.repository';
import { getBogotaPeriodBounds } from '@/backend/utils/dateRange';

export type { InventoryPeriod };

const inventoryService = {
  async checkStock(variantId: string) {
    const stock = await inventoryRepository.getTotalStockByVariantId(variantId);
    return { variantId, stock };
  },

  async decreaseStock(variantId: string, amount: number) {
    const { stock: currentStock } = await inventoryService.checkStock(variantId);
    if (currentStock < amount) {
      throw new Error(`Stock insuficiente. Disponible: ${currentStock}`);
    }
    const newStock = currentStock - amount;
    return inventoryService.updateInventoryStock(variantId, newStock);
  },

  async increaseStock(variantId: string, amount: number) {
    const { stock: currentStock } = await inventoryService.checkStock(variantId);
    const newStock = currentStock + amount;
    return inventoryService.updateInventoryStock(variantId, newStock);
  },

  async getAllInventory(tenantId: string) {
    return inventoryRepository.getAllProductsWithInventory(tenantId);
  },

  async updateInventoryStock(variantId: string, stock: number) {
    if (stock < 0) throw new Error('El stock no puede ser negativo');
    return inventoryRepository.createOrUpdateStock(variantId, stock);
  },

  async getInventoryDashboardStats(
    tenantId: string,
    period: InventoryPeriod = 'last_30_days'
  ) {
    const bounds = period === 'all_time' ? null : getBogotaPeriodBounds(period);
    const periodLabel = bounds ? bounds.label : 'Todo el historial';
    const rangeOptions = bounds ? { start: bounds.start, end: bounds.end } : undefined;

    const [
      metrics,
      topCategories,
      topSales,
      stagnantItems,
      outOfStockItems,
    ] = await Promise.all([
      inventoryRepository.getInventoryMetrics(tenantId),
      inventoryRepository.getTopCategories(tenantId, rangeOptions),
      inventoryRepository.getTopSales(tenantId, rangeOptions),
      inventoryRepository.getStagnantItems(tenantId),
      inventoryRepository.getOutOfStockItems(tenantId),
    ]);

    return {
      period,
      periodLabel,
      metrics,
      topCategories,
      topSales,
      stagnantItems,
      outOfStockItems,
    };
  },

  async getLowStockItems(tenantId: string) {
    return inventoryRepository.getLowStockItems(tenantId);
  },

  async getZeroStockCount(tenantId: string) {
    return inventoryRepository.getZeroStockCount(tenantId);
  },

  async getLowAndZeroStockCounts(tenantId: string) {
    return inventoryRepository.getLowAndZeroStockCounts(tenantId);
  },
};

export default inventoryService;