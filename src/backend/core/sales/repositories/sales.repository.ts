import prisma from '@/infrastructure/db/client';
import { PaymentMethod } from '@prisma/client';
import {
  DateBounds,
  FinancePeriod,
  getBogotaDayBounds,
  getBogotaPeriodBounds,
  getBogotaTrendRange,
} from '@/backend/utils/dateRange';

export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export interface CreateSaleItemRepoDTO {
  variantId: string;
  quantity: number;
  priceAtSale: number;
}

export interface RegisterSaleRepoDTO {
  tenantId: string;
  userId: string;
  customerId?: string;
  paymentMethod: PaymentMethod;
  items: Array<{
    variantId: string;
    quantity: number;
  }>;
}

const salesRepository = {
  async registerSale(data: RegisterSaleRepoDTO) {
    return prisma.$transaction(async (tx) => {
      const quantitiesByVariant = new Map<string, number>();
      for (const item of data.items) {
        quantitiesByVariant.set(
          item.variantId,
          (quantitiesByVariant.get(item.variantId) ?? 0) + item.quantity,
        );
      }

      const variantIds = [...quantitiesByVariant.keys()];
      const variants = await tx.variant.findMany({
        where: {
          variantId: { in: variantIds },
          product: { tenantId: data.tenantId },
        },
        select: {
          variantId: true,
          price: true,
          inventories: {
            select: { inventoryId: true, stock: true },
            orderBy: { createdAt: 'asc' },
          },
        },
      });

      if (variants.length !== variantIds.length) {
        throw new Error('Una o más variantes no están disponibles para esta tienda');
      }

      const items = [] as CreateSaleItemRepoDTO[];

      for (const variant of variants) {
        const quantity = quantitiesByVariant.get(variant.variantId)!;

        if (variant.inventories.length === 0) {
          throw new Error('La variante no tiene inventario configurado');
        }

        let remaining = quantity;
        for (const inventory of variant.inventories) {
          if (remaining <= 0) break;
          if (inventory.stock <= 0) continue;

          const deduction = Math.min(inventory.stock, remaining);
          const stockUpdate = await tx.inventory.updateMany({
            where: {
              inventoryId: inventory.inventoryId,
              stock: { gte: deduction },
            },
            data: { stock: { decrement: deduction } },
          });

          if (stockUpdate.count !== 1) {
            throw new Error(`Stock insuficiente para una de las variantes seleccionadas`);
          }

          remaining -= deduction;
        }

        if (remaining > 0) {
          throw new Error(`Stock insuficiente para una de las variantes seleccionadas`);
        }

        await tx.variant.update({
          where: { variantId: variant.variantId },
          data: { popularity: { increment: quantity } },
        });

        items.push({
          variantId: variant.variantId,
          quantity,
          priceAtSale: Number(variant.price),
        });
      }

      const total = items.reduce((sum, item) => sum + item.priceAtSale * item.quantity, 0);

      if (data.paymentMethod === PaymentMethod.debt) {
        if (!data.customerId) {
          throw new Error('Un fiado requiere seleccionar un cliente');
        }

        const debtUpdate = await tx.customer.updateMany({
          where: { customerId: data.customerId, tenantId: data.tenantId },
          data: { totalDebt: { increment: total } },
        });

        if (debtUpdate.count !== 1) {
          throw new Error('Cliente no encontrado');
        }
      }

      return tx.sale.create({
        data: {
          tenantId: data.tenantId,
          userId: data.userId,
          customerId: data.customerId,
          total,
          paymentMethod: data.paymentMethod,
          items: { create: items },
        },
        include: { items: true },
      });
    }, {
      maxWait: 5000,
      timeout: 10000,
    });
  },

  async getSalesByTenant(tenantId: string, { page = 1, limit = 50 }: PaginationOptions = {}) {
    const skip = (page - 1) * limit;
    return prisma.sale.findMany({
      where: { tenantId },
      select: {
        saleId: true,
        total: true,
        paymentMethod: true,
        createdAt: true,
        items: {
          select: {
            quantity: true,
            priceAtSale: true,
            variant: {
              select: {
                name: true,
                product: { select: { name: true } }
              }
            }
          }
        },
        user: { select: { name: true } },
        customer: { select: { customerId: true, name: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });
  },

  async getSalesByUser(tenantId: string, userId: string, { page = 1, limit = 50 }: PaginationOptions = {}) {
    const skip = (page - 1) * limit;
    return prisma.sale.findMany({
      where: { tenantId, userId },
      select: {
        saleId: true,
        total: true,
        paymentMethod: true,
        createdAt: true,
        items: {
          select: {
            quantity: true,
            priceAtSale: true,
            variant: {
              select: {
                name: true,
                product: { select: { name: true } }
              }
            }
          }
        },
        user: { select: { name: true } },
        customer: { select: { customerId: true, name: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });
  },

  async getSalesInRange(tenantId: string, start: Date, end: Date) {
    const rows = await prisma.$queryRaw<
      Array<{
        totalRevenue: number;
        totalOrders: number;
        cashRevenue: number;
        transferRevenue: number;
        debtRevenue: number;
        cashOrders: number;
        transferOrders: number;
        debtOrders: number;
      }>
    >`
      SELECT
        COALESCE(SUM(s."total"), 0)::float8 AS "totalRevenue",
        COUNT(s."saleId")::int AS "totalOrders",
        COALESCE(SUM(CASE WHEN s."paymentMethod"::text = 'cash' THEN s."total" ELSE 0 END), 0)::float8 AS "cashRevenue",
        COALESCE(SUM(CASE WHEN s."paymentMethod"::text IN ('transfer', 'online') THEN s."total" ELSE 0 END), 0)::float8 AS "transferRevenue",
        COALESCE(SUM(CASE WHEN s."paymentMethod"::text = 'debt' THEN s."total" ELSE 0 END), 0)::float8 AS "debtRevenue",
        COUNT(CASE WHEN s."paymentMethod"::text = 'cash' THEN 1 END)::int AS "cashOrders",
        COUNT(CASE WHEN s."paymentMethod"::text IN ('transfer', 'online') THEN 1 END)::int AS "transferOrders",
        COUNT(CASE WHEN s."paymentMethod"::text = 'debt' THEN 1 END)::int AS "debtOrders"
      FROM "sales" s
      WHERE s."tenantId" = ${tenantId}
        AND s."createdAt" >= ${start}
        AND s."createdAt" <= ${end}
    `;

    const row = rows[0];
    return {
      totalRevenue: Number(row?.totalRevenue ?? 0),
      totalOrders: Number(row?.totalOrders ?? 0),
      cashRevenue: Number(row?.cashRevenue ?? 0),
      transferRevenue: Number(row?.transferRevenue ?? 0),
      debtRevenue: Number(row?.debtRevenue ?? 0),
      cashOrders: Number(row?.cashOrders ?? 0),
      transferOrders: Number(row?.transferOrders ?? 0),
      debtOrders: Number(row?.debtOrders ?? 0),
    };
  },

  async getSalesToday(tenantId: string) {
    const { start, end } = getBogotaDayBounds();
    return salesRepository.getSalesInRange(tenantId, start, end);
  },

  async getSalesMonth(tenantId: string, period: FinancePeriod = 'current_month') {
    const bounds: DateBounds = getBogotaPeriodBounds(period);
    const summary = await salesRepository.getSalesInRange(tenantId, bounds.start, bounds.end);
    return {
      ...summary,
      periodLabel: bounds.label,
    };
  },

  async getProfitPeriod(tenantId: string, start: Date, end: Date) {
    const [salesSummary, costRows] = await Promise.all([
      salesRepository.getSalesInRange(tenantId, start, end),
      prisma.$queryRaw<Array<{ totalCost: number; itemsWithoutCost: number }>>`
        SELECT
          COALESCE(SUM(si."quantity" * v."cost"), 0)::float8 AS "totalCost",
          COUNT(CASE WHEN v."cost" <= 0 THEN 1 END)::int AS "itemsWithoutCost"
        FROM "sale_items" si
        INNER JOIN "sales" s ON s."saleId" = si."saleId"
        INNER JOIN "variants" v ON v."variantId" = si."variantId"
        WHERE s."tenantId" = ${tenantId}
          AND s."createdAt" >= ${start}
          AND s."createdAt" <= ${end}
      `,
    ]);

    const totalRevenue = salesSummary.totalRevenue;
    const totalCost = Number(costRows[0]?.totalCost ?? 0);
    const itemsWithoutCost = Number(costRows[0]?.itemsWithoutCost ?? 0);
    const totalProfit = totalRevenue - totalCost;
    const margin =
      totalRevenue > 0
        ? Number(((totalProfit / totalRevenue) * 100).toFixed(1))
        : 0;

    return {
      totalRevenue,
      totalCost,
      totalProfit,
      margin,
      itemsWithoutCost,
    };
  },

  async getProfitMonth(tenantId: string, period: FinancePeriod = 'current_month') {
    const { start, end } = getBogotaPeriodBounds(period);
    return salesRepository.getProfitPeriod(tenantId, start, end);
  },

  async getSalesTrend(tenantId: string, days: 7 | 30 = 30) {
    const { start, end, dateKeys } = getBogotaTrendRange(days);

    const rows = await prisma.$queryRaw<
      Array<{ date: string; revenue: number; orders: number }>
    >`
      SELECT
        TO_CHAR((s."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'America/Bogota', 'YYYY-MM-DD') AS "date",
        COALESCE(SUM(s."total"), 0)::float8 AS "revenue",
        COUNT(s."saleId")::int AS "orders"
      FROM "sales" s
      WHERE s."tenantId" = ${tenantId}
        AND s."createdAt" >= ${start}
        AND s."createdAt" <= ${end}
      GROUP BY 1
      ORDER BY 1 ASC
    `;

    const rowMap = new Map(rows.map((r) => [r.date, r]));

    return dateKeys.map((date) => {
      const found = rowMap.get(date);
      return {
        date,
        revenue: Number(found?.revenue ?? 0),
        orders: Number(found?.orders ?? 0),
      };
    });
  },

  async getSalesTodayItems(tenantId: string) {
    const { start, end } = getBogotaDayBounds();

    const result = await prisma.saleItem.aggregate({
      where: {
        sale: {
          tenantId,
          createdAt: { gte: start, lte: end },
        },
      },
      _sum: { quantity: true },
    });

    return { totalItems: result._sum.quantity ?? 0 };
  },

  async getTeamTodaySummary(tenantId: string) {
    const { start, end } = getBogotaDayBounds();

    const rows = await prisma.$queryRaw<
      Array<{
        userId: string;
        name: string;
        role: string;
        ordersCount: number;
        salesTotal: number;
        cashAndTransferTotal: number;
        debtTotal: number;
        paymentsCount: number;
        paymentsTotal: number;
      }>
    >`
      SELECT
        u."userId",
        u."name",
        u."role"::text AS "role",
        COALESCE(s_agg."ordersCount", 0)::int AS "ordersCount",
        COALESCE(s_agg."salesTotal", 0)::float8 AS "salesTotal",
        COALESCE(s_agg."cashAndTransferTotal", 0)::float8 AS "cashAndTransferTotal",
        COALESCE(s_agg."debtTotal", 0)::float8 AS "debtTotal",
        COALESCE(p_agg."paymentsCount", 0)::int AS "paymentsCount",
        COALESCE(p_agg."paymentsTotal", 0)::float8 AS "paymentsTotal"
      FROM "users" u
      LEFT JOIN (
        SELECT
          s."userId",
          COUNT(*)::int AS "ordersCount",
          COALESCE(SUM(s."total"), 0)::float8 AS "salesTotal",
          COALESCE(SUM(CASE WHEN s."paymentMethod"::text <> 'debt' THEN s."total" ELSE 0 END), 0)::float8 AS "cashAndTransferTotal",
          COALESCE(SUM(CASE WHEN s."paymentMethod"::text = 'debt' THEN s."total" ELSE 0 END), 0)::float8 AS "debtTotal"
        FROM "sales" s
        WHERE s."tenantId" = ${tenantId}
          AND s."createdAt" >= ${start}
          AND s."createdAt" <= ${end}
        GROUP BY s."userId"
      ) s_agg ON s_agg."userId" = u."userId"
      LEFT JOIN (
        SELECT
          p."userId",
          COUNT(*)::int AS "paymentsCount",
          COALESCE(SUM(p."amount"), 0)::float8 AS "paymentsTotal"
        FROM "payments" p
        WHERE p."tenantId" = ${tenantId}
          AND p."userId" IS NOT NULL
          AND p."createdAt" >= ${start}
          AND p."createdAt" <= ${end}
        GROUP BY p."userId"
      ) p_agg ON p_agg."userId" = u."userId"
      WHERE u."tenantId" = ${tenantId}
        AND (COALESCE(s_agg."ordersCount", 0) > 0 OR COALESCE(p_agg."paymentsCount", 0) > 0)
      ORDER BY "salesTotal" DESC, "paymentsTotal" DESC
    `;

    return rows.map((row) => ({
      userId: row.userId,
      name: row.name,
      role: row.role,
      ordersCount: Number(row.ordersCount ?? 0),
      salesTotal: Number(row.salesTotal ?? 0),
      cashAndTransferTotal: Number(row.cashAndTransferTotal ?? 0),
      debtTotal: Number(row.debtTotal ?? 0),
      paymentsCount: Number(row.paymentsCount ?? 0),
      paymentsTotal: Number(row.paymentsTotal ?? 0),
    }));
  },
};

export default salesRepository;
