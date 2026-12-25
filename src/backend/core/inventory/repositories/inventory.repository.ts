import prisma from '@/infrastructure/db/client';
import { LOW_STOCK_THRESHOLD, STAGNANT_PRODUCT_DAYS } from '../constants';

export type InventoryPeriod = 'last_30_days' | 'current_month' | 'previous_month' | 'all_time';

const inventoryRepository = {
  async getInventoryByVariantId(variantId: string) {
    return prisma.inventory.findFirst({
      where: { variantId },
    });
  },

  async getTotalStockByVariantId(variantId: string): Promise<number> {
    const result = await prisma.inventory.aggregate({
      where: { variantId },
      _sum: { stock: true },
    });
    return result._sum.stock ?? 0;
  },

  async getAllProductsWithInventory(tenantId: string) {
    return prisma.product.findMany({
      where: { tenantId },
      select: {
        productId: true,
        name: true,
        description: true,
        gender: true,
        isPublic: true,
        category: {
          select: { categoryId: true, name: true }
        },
        variants: {
          select: {
            variantId: true,
            name: true,
            sku: true,
            color: true,
            size: true,
            price: true,
            cost: true,
            popularity: true,
            isActive: true,
            inventories: {
              select: { inventoryId: true, stock: true },
              orderBy: { createdAt: 'asc' }
            }
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });
  },

  async createOrUpdateStock(variantId: string, stock: number) {
    const stockVal = Number(stock);
    if (!Number.isFinite(stockVal) || stockVal < 0) {
      throw new Error('El stock debe ser un número válido mayor o igual a 0');
    }
    const normalizedStock = Math.floor(stockVal);

    return prisma.$transaction(async (tx) => {
      const existingInventories = await tx.inventory.findMany({
        where: { variantId },
        orderBy: { createdAt: 'asc' },
        select: { inventoryId: true },
      });

      if (existingInventories.length === 0) {
        return tx.inventory.create({
          data: {
            variantId,
            stock: normalizedStock,
          },
        });
      }

      const [primary, ...extras] = existingInventories;
      const updated = await tx.inventory.update({
        where: { inventoryId: primary.inventoryId },
        data: { stock: normalizedStock },
      });

      if (extras.length > 0) {
        await tx.inventory.updateMany({
          where: {
            inventoryId: { in: extras.map((inv) => inv.inventoryId) },
          },
          data: { stock: 0 },
        });
      }

      return updated;
    });
  },

  async getLowStockItems(tenantId: string) {
    const rows = await prisma.$queryRaw<Array<{ count: number }>>`
      SELECT COUNT(*)::int AS "count"
      FROM "variants" v
      INNER JOIN "products" p ON p."productId" = v."productId"
      LEFT JOIN (
        SELECT "variantId", COALESCE(SUM("stock"), 0)::int AS "totalStock"
        FROM "inventories"
        GROUP BY "variantId"
      ) inv ON inv."variantId" = v."variantId"
      WHERE p."tenantId" = ${tenantId}
        AND v."isActive" = true
        AND COALESCE(inv."totalStock", 0) <= ${LOW_STOCK_THRESHOLD}
    `;

    return { totalLowStockItems: Number(rows[0]?.count ?? 0) };
  },

  async getInventoryMetrics(tenantId: string) {
    const rows = await prisma.$queryRaw<
      Array<{
        totalPhysicalItems: number;
        totalInvestedCapital: number;
        activeVariantsCount: number;
        zeroStockCount: number;
        lowStockCount: number;
        criticalStockItems: number;
      }>
    >`
      SELECT
        COALESCE(SUM(COALESCE(inv."totalStock", 0)), 0)::int AS "totalPhysicalItems",
        COALESCE(SUM(COALESCE(inv."totalStock", 0) * v."cost"), 0)::float8 AS "totalInvestedCapital",
        COUNT(v."variantId")::int AS "activeVariantsCount",
        COUNT(CASE WHEN COALESCE(inv."totalStock", 0) = 0 THEN 1 END)::int AS "zeroStockCount",
        COUNT(CASE WHEN COALESCE(inv."totalStock", 0) BETWEEN 1 AND ${LOW_STOCK_THRESHOLD} THEN 1 END)::int AS "lowStockCount",
        COUNT(CASE WHEN COALESCE(inv."totalStock", 0) <= ${LOW_STOCK_THRESHOLD} THEN 1 END)::int AS "criticalStockItems"
      FROM "variants" v
      INNER JOIN "products" p ON p."productId" = v."productId"
      LEFT JOIN (
        SELECT "variantId", COALESCE(SUM("stock"), 0)::int AS "totalStock"
        FROM "inventories"
        GROUP BY "variantId"
      ) inv ON inv."variantId" = v."variantId"
      WHERE p."tenantId" = ${tenantId}
        AND v."isActive" = true
    `;

    const row = rows[0];
    return {
      totalPhysicalItems: Number(row?.totalPhysicalItems ?? 0),
      totalInvestedCapital: Number(row?.totalInvestedCapital ?? 0),
      activeVariantsCount: Number(row?.activeVariantsCount ?? 0),
      zeroStockCount: Number(row?.zeroStockCount ?? 0),
      lowStockCount: Number(row?.lowStockCount ?? 0),
      criticalStockItems: Number(row?.criticalStockItems ?? 0),
    };
  },

  async getZeroStockCount(tenantId: string): Promise<number> {
    const rows = await prisma.$queryRaw<Array<{ count: number }>>`
      SELECT COUNT(*)::int AS "count"
      FROM "variants" v
      INNER JOIN "products" p ON p."productId" = v."productId"
      LEFT JOIN (
        SELECT "variantId", COALESCE(SUM("stock"), 0)::int AS "totalStock"
        FROM "inventories"
        GROUP BY "variantId"
      ) inv ON inv."variantId" = v."variantId"
      WHERE p."tenantId" = ${tenantId}
        AND v."isActive" = true
        AND COALESCE(inv."totalStock", 0) = 0
    `;

    return Number(rows[0]?.count ?? 0);
  },

  async getLowAndZeroStockCounts(tenantId: string) {
    const rows = await prisma.$queryRaw<
      Array<{ zeroStockCount: number; lowStockOnlyCount: number; criticalStockCount: number }>
    >`
      SELECT
        COUNT(CASE WHEN COALESCE(inv."totalStock", 0) = 0 THEN 1 END)::int AS "zeroStockCount",
        COUNT(CASE WHEN COALESCE(inv."totalStock", 0) BETWEEN 1 AND ${LOW_STOCK_THRESHOLD} THEN 1 END)::int AS "lowStockOnlyCount",
        COUNT(CASE WHEN COALESCE(inv."totalStock", 0) <= ${LOW_STOCK_THRESHOLD} THEN 1 END)::int AS "criticalStockCount"
      FROM "variants" v
      INNER JOIN "products" p ON p."productId" = v."productId"
      LEFT JOIN (
        SELECT "variantId", COALESCE(SUM("stock"), 0)::int AS "totalStock"
        FROM "inventories"
        GROUP BY "variantId"
      ) inv ON inv."variantId" = v."variantId"
      WHERE p."tenantId" = ${tenantId}
        AND v."isActive" = true
    `;

    const row = rows[0];
    return {
      zeroStockCount: Number(row?.zeroStockCount ?? 0),
      lowStockOnlyCount: Number(row?.lowStockOnlyCount ?? 0),
      criticalStockCount: Number(row?.criticalStockCount ?? 0),
    };
  },

  async getTopCategories(tenantId: string, options?: { start?: Date; end?: Date; limit?: number }) {
    const limit = options?.limit ?? 4;
    const rows =
      options?.start && options?.end
        ? await prisma.$queryRaw<
            Array<{
              categoryId: string;
              name: string;
              totalSold: number;
              totalRevenue: number;
            }>
          >`
            SELECT
              c."categoryId",
              c."name",
              COALESCE(SUM(si."quantity"), 0)::int AS "totalSold",
              COALESCE(SUM(si."quantity" * si."finalPriceAtSale"), 0)::float8 AS "totalRevenue"
            FROM "sale_items" si
            INNER JOIN "sales" s ON s."saleId" = si."saleId"
            INNER JOIN "variants" v ON v."variantId" = si."variantId"
            INNER JOIN "products" p ON p."productId" = v."productId"
            INNER JOIN "categories" c ON c."categoryId" = p."categoryId"
            WHERE s."tenantId" = ${tenantId}
              AND s."createdAt" >= ${options.start}
              AND s."createdAt" <= ${options.end}
            GROUP BY c."categoryId", c."name"
            ORDER BY "totalSold" DESC, "totalRevenue" DESC
            LIMIT ${limit}
          `
        : await prisma.$queryRaw<
            Array<{
              categoryId: string;
              name: string;
              totalSold: number;
              totalRevenue: number;
            }>
          >`
            SELECT
              c."categoryId",
              c."name",
              COALESCE(SUM(si."quantity"), 0)::int AS "totalSold",
              COALESCE(SUM(si."quantity" * si."finalPriceAtSale"), 0)::float8 AS "totalRevenue"
            FROM "sale_items" si
            INNER JOIN "sales" s ON s."saleId" = si."saleId"
            INNER JOIN "variants" v ON v."variantId" = si."variantId"
            INNER JOIN "products" p ON p."productId" = v."productId"
            INNER JOIN "categories" c ON c."categoryId" = p."categoryId"
            WHERE s."tenantId" = ${tenantId}
            GROUP BY c."categoryId", c."name"
            ORDER BY "totalSold" DESC, "totalRevenue" DESC
            LIMIT ${limit}
          `;

    return rows.map((r) => ({
      categoryId: r.categoryId,
      name: r.name,
      totalSold: Number(r.totalSold ?? 0),
      totalRevenue: Number(r.totalRevenue ?? 0),
    }));
  },

  async getTopSales(tenantId: string, options?: { start?: Date; end?: Date; limit?: number }) {
    const limit = options?.limit ?? 5;
    const rows =
      options?.start && options?.end
        ? await prisma.$queryRaw<
            Array<{
              variantId: string;
              productName: string;
              size: string;
              color: string;
              stock: number;
              totalSold: number;
              totalRevenue: number;
            }>
          >`
            SELECT
              v."variantId",
              p."name" AS "productName",
              v."size",
              v."color",
              COALESCE(inv."totalStock", 0)::int AS "stock",
              COALESCE(SUM(si."quantity"), 0)::int AS "totalSold",
              COALESCE(SUM(si."quantity" * si."finalPriceAtSale"), 0)::float8 AS "totalRevenue"
            FROM "sale_items" si
            INNER JOIN "sales" s ON s."saleId" = si."saleId"
            INNER JOIN "variants" v ON v."variantId" = si."variantId"
            INNER JOIN "products" p ON p."productId" = v."productId"
            LEFT JOIN (
              SELECT "variantId", COALESCE(SUM("stock"), 0)::int AS "totalStock"
              FROM "inventories"
              GROUP BY "variantId"
            ) inv ON inv."variantId" = v."variantId"
            WHERE s."tenantId" = ${tenantId}
              AND s."createdAt" >= ${options.start}
              AND s."createdAt" <= ${options.end}
            GROUP BY v."variantId", p."name", v."size", v."color", inv."totalStock"
            ORDER BY "totalSold" DESC, "totalRevenue" DESC
            LIMIT ${limit}
          `
        : await prisma.$queryRaw<
            Array<{
              variantId: string;
              productName: string;
              size: string;
              color: string;
              stock: number;
              totalSold: number;
              totalRevenue: number;
            }>
          >`
            SELECT
              v."variantId",
              p."name" AS "productName",
              v."size",
              v."color",
              COALESCE(inv."totalStock", 0)::int AS "stock",
              COALESCE(SUM(si."quantity"), 0)::int AS "totalSold",
              COALESCE(SUM(si."quantity" * si."finalPriceAtSale"), 0)::float8 AS "totalRevenue"
            FROM "sale_items" si
            INNER JOIN "sales" s ON s."saleId" = si."saleId"
            INNER JOIN "variants" v ON v."variantId" = si."variantId"
            INNER JOIN "products" p ON p."productId" = v."productId"
            LEFT JOIN (
              SELECT "variantId", COALESCE(SUM("stock"), 0)::int AS "totalStock"
              FROM "inventories"
              GROUP BY "variantId"
            ) inv ON inv."variantId" = v."variantId"
            WHERE s."tenantId" = ${tenantId}
            GROUP BY v."variantId", p."name", v."size", v."color", inv."totalStock"
            ORDER BY "totalSold" DESC, "totalRevenue" DESC
            LIMIT ${limit}
          `;

    return rows.map((r) => ({
      variantId: r.variantId,
      productName: r.productName,
      size: r.size,
      color: r.color,
      stock: Number(r.stock ?? 0),
      totalSold: Number(r.totalSold ?? 0),
      totalRevenue: Number(r.totalRevenue ?? 0),
    }));
  },

  async getStagnantItems(tenantId: string, limit = 5) {
    const stagnantCutoff = new Date(Date.now() - STAGNANT_PRODUCT_DAYS * 24 * 60 * 60 * 1000);

    const rows = await prisma.$queryRaw<
      Array<{
        variantId: string;
        productName: string;
        size: string;
        color: string;
        stock: number;
        immobilizedCapital: number;
        lastActivityAt: Date;
        lastStockUpdateAt: Date | null;
      }>
    >`
      SELECT
        v."variantId",
        p."name" AS "productName",
        v."size",
        v."color",
        inv."totalStock"::int AS "stock",
        (inv."totalStock" * v."cost")::float8 AS "immobilizedCapital",
        COALESCE(MAX(s."createdAt"), v."createdAt") AS "lastActivityAt",
        inv."lastStockUpdateAt"
      FROM "variants" v
      INNER JOIN "products" p ON p."productId" = v."productId"
      INNER JOIN (
        SELECT
          "variantId",
          COALESCE(SUM("stock"), 0)::int AS "totalStock",
          MAX("updatedAt") AS "lastStockUpdateAt"
        FROM "inventories"
        GROUP BY "variantId"
        HAVING COALESCE(SUM("stock"), 0) > 0
      ) inv ON inv."variantId" = v."variantId"
      LEFT JOIN "sale_items" si ON si."variantId" = v."variantId"
      LEFT JOIN "sales" s ON s."saleId" = si."saleId" AND s."tenantId" = ${tenantId}
      WHERE p."tenantId" = ${tenantId}
        AND v."isActive" = true
      GROUP BY v."variantId", p."name", v."size", v."color", inv."totalStock", inv."lastStockUpdateAt", v."cost", v."createdAt"
      HAVING COALESCE(MAX(s."createdAt"), v."createdAt") < ${stagnantCutoff}
      ORDER BY "lastActivityAt" ASC, "immobilizedCapital" DESC
      LIMIT ${limit}
    `;

    const nowMs = Date.now();
    return rows.map((r) => {
      const lastActivityMs = new Date(r.lastActivityAt).getTime();
      const daysSinceStockUpdate = r.lastStockUpdateAt
        ? Math.max(0, Math.floor((nowMs - new Date(r.lastStockUpdateAt).getTime()) / (1000 * 60 * 60 * 24)))
        : null;
      return {
        variantId: r.variantId,
        productName: r.productName,
        size: r.size,
        color: r.color,
        stock: Number(r.stock ?? 0),
        immobilizedCapital: Number(r.immobilizedCapital ?? 0),
        daysWithoutSale: Math.max(
          STAGNANT_PRODUCT_DAYS,
          Math.floor((nowMs - lastActivityMs) / (1000 * 60 * 60 * 24))
        ),
        daysSinceStockUpdate,
      };
    });
  },

  async getOutOfStockItems(tenantId: string, limit = 6) {
    const rows = await prisma.$queryRaw<
      Array<{
        variantId: string;
        productName: string;
        size: string;
        color: string;
        sku: string;
        stock: number;
      }>
    >`
      SELECT
        v."variantId",
        p."name" AS "productName",
        v."size",
        v."color",
        v."sku",
        COALESCE(inv."totalStock", 0)::int AS "stock"
      FROM "variants" v
      INNER JOIN "products" p ON p."productId" = v."productId"
      LEFT JOIN (
        SELECT "variantId", COALESCE(SUM("stock"), 0)::int AS "totalStock"
        FROM "inventories"
        GROUP BY "variantId"
      ) inv ON inv."variantId" = v."variantId"
      WHERE p."tenantId" = ${tenantId}
        AND v."isActive" = true
        AND COALESCE(inv."totalStock", 0) <= ${LOW_STOCK_THRESHOLD}
      ORDER BY COALESCE(inv."totalStock", 0) ASC, v."popularity" DESC
      LIMIT ${limit}
    `;

    return rows.map((r) => ({
      variantId: r.variantId,
      productName: r.productName,
      size: r.size,
      color: r.color,
      sku: r.sku,
      stock: Number(r.stock ?? 0),
    }));
  },
};

export default inventoryRepository;