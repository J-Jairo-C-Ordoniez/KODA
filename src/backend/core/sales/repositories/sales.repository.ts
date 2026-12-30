import prisma from '@/infrastructure/db/client';
import { BusinessRuleError, NotFoundError } from '@/backend/utils/appError';
import { DiscountType, PaymentMethod } from '@prisma/client';
import {
  DateBounds,
  FinancePeriod,
  SalesHistoryPeriod,
  getBogotaDayBounds,
  getBogotaPeriodBounds,
  getBogotaSalesHistoryBounds,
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
  costAtSale: number | null;
  finalPriceAtSale: number;
  discountAmount: number;
  discountType: DiscountType | null;
}

export interface RegisterSaleRepoDTO {
  tenantId: string;
  userId: string;
  customerId?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: Array<{
    variantId: string;
    quantity: number;
    discountType?: DiscountType | null;
    discountValue?: number | null;
  }>;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function resolveItemPricing(
  priceAtSale: number,
  discountType?: DiscountType | null,
  discountValue?: number | null,
): { finalPriceAtSale: number; discountAmount: number; discountType: DiscountType | null } {
  if (!discountType || discountValue === null || discountValue === undefined) {
    return { finalPriceAtSale: roundMoney(priceAtSale), discountAmount: 0, discountType: null };
  }

  if (!Number.isFinite(discountValue) || discountValue < 0) {
    throw new Error('El valor del descuento no es válido');
  }

  if (discountType === DiscountType.percentage) {
    if (discountValue === 0) {
      return { finalPriceAtSale: roundMoney(priceAtSale), discountAmount: 0, discountType: null };
    }
    if (discountValue > 100) {
      throw new Error('El descuento porcentual no puede superar el 100%');
    }
    const discountAmount = roundMoney(priceAtSale * (discountValue / 100));
    const finalPriceAtSale = roundMoney(Math.max(0, priceAtSale - discountAmount));
    return { finalPriceAtSale, discountAmount, discountType };
  }

  if (discountType === DiscountType.fixed) {
    if (discountValue === 0) {
      return { finalPriceAtSale: roundMoney(priceAtSale), discountAmount: 0, discountType: null };
    }
    if (discountValue > priceAtSale) {
      throw new Error('El descuento fijo no puede superar el precio de la prenda');
    }
    const discountAmount = roundMoney(discountValue);
    const finalPriceAtSale = roundMoney(Math.max(0, priceAtSale - discountAmount));
    return { finalPriceAtSale, discountAmount, discountType };
  }

  if (discountType === DiscountType.negotiated) {
    if (discountValue > priceAtSale) {
      throw new Error('El precio negociado no puede superar el precio original');
    }
    const finalPriceAtSale = roundMoney(discountValue);
    const discountAmount = roundMoney(priceAtSale - finalPriceAtSale);
    if (discountAmount <= 0) {
      return { finalPriceAtSale: roundMoney(priceAtSale), discountAmount: 0, discountType: null };
    }
    return { finalPriceAtSale, discountAmount, discountType };
  }

  return { finalPriceAtSale: roundMoney(priceAtSale), discountAmount: 0, discountType: null };
}

const salesRepository = {
  async registerSale(data: RegisterSaleRepoDTO) {
    return prisma.$transaction(async (tx) => {
      const quantitiesByVariant = new Map<string, number>();
      const discountsByVariant = new Map<
        string,
        { discountType?: DiscountType | null; discountValue?: number | null }
      >();
      for (const item of data.items) {
        quantitiesByVariant.set(
          item.variantId,
          (quantitiesByVariant.get(item.variantId) ?? 0) + item.quantity,
        );
        if (item.discountType !== undefined || item.discountValue !== undefined) {
          discountsByVariant.set(item.variantId, {
            discountType: item.discountType,
            discountValue: item.discountValue,
          });
        }
      }

      const variantIds = [...quantitiesByVariant.keys()];
      const variants = await tx.variant.findMany({
        where: {
          variantId: { in: variantIds },
          product: { tenantId: data.tenantId },
        },
        select: {
          variantId: true,
          name: true,
          price: true,
          cost: true,
          isActive: true,
          inventories: {
            select: { inventoryId: true, stock: true },
            orderBy: { createdAt: 'asc' },
          },
        },
      });

      if (variants.length !== variantIds.length) {
        throw new NotFoundError('Una o más variantes no están disponibles para esta tienda');
      }

      const inactiveVariant = variants.find((v) => !v.isActive);
      if (inactiveVariant) {
        throw new BusinessRuleError(
          `La variante "${inactiveVariant.name}" está pausada y no se puede vender.`
        );
      }

      const items = [] as CreateSaleItemRepoDTO[];

      for (const variant of variants) {
        const quantity = quantitiesByVariant.get(variant.variantId)!;

        if (variant.inventories.length === 0) {
          throw new Error('La variante no tiene inventario configurado');
        }

        const stockBefore = variant.inventories.reduce((sum, inv) => sum + inv.stock, 0);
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

        await tx.inventoryMovement.create({
          data: {
            tenantId: data.tenantId,
            variantId: variant.variantId,
            userId: data.userId,
            type: 'sale',
            quantityDelta: -quantity,
            stockBefore,
            stockAfter: stockBefore - quantity,
            note: 'Venta registrada en POS',
          },
        });

        await tx.variant.update({
          where: { variantId: variant.variantId },
          data: { popularity: { increment: quantity } },
        });

        const priceAtSale = roundMoney(Number(variant.price));
        const rawCost = Number(variant.cost);
        const costAtSale = Number.isFinite(rawCost) && rawCost > 0 ? roundMoney(rawCost) : null;
        const discountInput = discountsByVariant.get(variant.variantId);
        const pricing = resolveItemPricing(
          priceAtSale,
          discountInput?.discountType,
          discountInput?.discountValue,
        );

        items.push({
          variantId: variant.variantId,
          quantity,
          priceAtSale,
          costAtSale,
          finalPriceAtSale: pricing.finalPriceAtSale,
          discountAmount: pricing.discountAmount,
          discountType: pricing.discountType,
        });
      }

      const subtotal = roundMoney(
        items.reduce((sum, item) => sum + item.priceAtSale * item.quantity, 0),
      );
      const discountTotal = roundMoney(
        items.reduce((sum, item) => sum + item.discountAmount * item.quantity, 0),
      );
      const total = roundMoney(
        items.reduce((sum, item) => sum + item.finalPriceAtSale * item.quantity, 0),
      );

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
          subtotal,
          discountTotal,
          total,
          paymentMethod: data.paymentMethod,
          notes: data.notes?.trim() || null,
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
        subtotal: true,
        discountTotal: true,
        total: true,
        paymentMethod: true,
        notes: true,
        createdAt: true,
        items: {
          select: {
            quantity: true,
            priceAtSale: true,
            costAtSale: true,
            finalPriceAtSale: true,
            discountAmount: true,
            discountType: true,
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
        subtotal: true,
        discountTotal: true,
        total: true,
        paymentMethod: true,
        notes: true,
        createdAt: true,
        items: {
          select: {
            quantity: true,
            priceAtSale: true,
            costAtSale: true,
            finalPriceAtSale: true,
            discountAmount: true,
            discountType: true,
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

  async getSalesHistoryByPeriod(
    tenantId: string,
    period: SalesHistoryPeriod = 'today',
    { page = 1, limit = 20 }: PaginationOptions = {}
  ) {
    const bounds = getBogotaSalesHistoryBounds(period);
    const skip = (page - 1) * limit;

    const where = {
      tenantId,
      createdAt: {
        gte: bounds.start,
        lte: bounds.end,
      },
    };

    const [summary, items, total] = await Promise.all([
      salesRepository.getSalesInRange(tenantId, bounds.start, bounds.end),
      prisma.sale.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          saleId: true,
          subtotal: true,
          discountTotal: true,
          total: true,
          paymentMethod: true,
          notes: true,
          createdAt: true,
          customer: {
            select: { name: true, phone: true },
          },
          user: {
            select: { name: true },
          },
          items: {
            select: {
              quantity: true,
              priceAtSale: true,
              finalPriceAtSale: true,
              discountAmount: true,
              variant: {
                select: {
                  name: true,
                  size: true,
                  color: true,
                  product: {
                    select: { name: true },
                  },
                },
              },
            },
          },
        },
      }),
      prisma.sale.count({ where }),
    ]);

    const averageTicket =
      summary.totalOrders > 0 ? roundMoney(summary.totalRevenue / summary.totalOrders) : 0;

    return {
      period,
      periodLabel: bounds.label,
      summary: {
        ...summary,
        averageTicket,
      },
      items: items.map((sale) => ({
        saleId: sale.saleId,
        subtotal: Number(sale.subtotal),
        discountTotal: Number(sale.discountTotal),
        total: Number(sale.total),
        paymentMethod: sale.paymentMethod,
        notes: sale.notes ?? undefined,
        createdAt: sale.createdAt.toISOString(),
        customerName: sale.customer?.name ?? undefined,
        customerPhone: sale.customer?.phone ?? undefined,
        sellerName: sale.user?.name ?? undefined,
        items: sale.items.map((item) => ({
          name: `${item.variant.product.name} · ${item.variant.name}`,
          size: item.variant.size,
          color: item.variant.color,
          quantity: item.quantity,
          unitPrice: Number(item.priceAtSale),
          finalPrice: Number(item.finalPriceAtSale),
          discountAmount: Number(item.discountAmount),
        })),
      })),
      page,
      limit,
      total,
      hasMore: skip + items.length < total,
    };
  },

  async getProfitPeriod(tenantId: string, start: Date, end: Date) {
    const [salesSummary, profitRows] = await Promise.all([
      salesRepository.getSalesInRange(tenantId, start, end),
      prisma.$queryRaw<
        Array<{
          knownRevenue: number;
          unknownRevenue: number;
          totalCost: number;
          totalDiscounts: number;
          itemsWithoutCost: number;
        }>
      >`
        SELECT
          COALESCE(
            SUM(CASE WHEN si."costAtSale" IS NOT NULL AND si."costAtSale" > 0 THEN si."quantity" * si."finalPriceAtSale" ELSE 0 END),
            0
          )::float8 AS "knownRevenue",
          COALESCE(
            SUM(CASE WHEN si."costAtSale" IS NULL OR si."costAtSale" <= 0 THEN si."quantity" * si."finalPriceAtSale" ELSE 0 END),
            0
          )::float8 AS "unknownRevenue",
          COALESCE(
            SUM(CASE WHEN si."costAtSale" IS NOT NULL AND si."costAtSale" > 0 THEN si."quantity" * si."costAtSale" ELSE 0 END),
            0
          )::float8 AS "totalCost",
          COALESCE(SUM(si."quantity" * si."discountAmount"), 0)::float8 AS "totalDiscounts",
          COALESCE(
            SUM(CASE WHEN si."costAtSale" IS NULL OR si."costAtSale" <= 0 THEN si."quantity" ELSE 0 END),
            0
          )::int AS "itemsWithoutCost"
        FROM "sale_items" si
        INNER JOIN "sales" s ON s."saleId" = si."saleId"
        WHERE s."tenantId" = ${tenantId}
          AND s."createdAt" >= ${start}
          AND s."createdAt" <= ${end}
      `,
    ]);

    const totalRevenue = salesSummary.totalRevenue;
    const knownRevenue = Number(profitRows[0]?.knownRevenue ?? 0);
    const unknownRevenue = Number(profitRows[0]?.unknownRevenue ?? 0);
    const totalCost = Number(profitRows[0]?.totalCost ?? 0);
    const totalDiscounts = Number(profitRows[0]?.totalDiscounts ?? 0);
    const itemsWithoutCost = Number(profitRows[0]?.itemsWithoutCost ?? 0);
    const totalProfit = roundMoney(knownRevenue - totalCost);
    const margin =
      knownRevenue > 0
        ? Number(((totalProfit / knownRevenue) * 100).toFixed(1))
        : 0;
    const uncostedRevenuePercent =
      totalRevenue > 0
        ? Number(((unknownRevenue / totalRevenue) * 100).toFixed(1))
        : 0;
    const isPartial = itemsWithoutCost > 0;

    return {
      totalRevenue,
      knownRevenue,
      unknownRevenue,
      uncostedRevenuePercent,
      totalCost,
      totalDiscounts,
      totalProfit,
      margin,
      itemsWithoutCost,
      isPartial,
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

    const [rows, unassignedRows] = await Promise.all([
      prisma.$queryRaw<
        Array<{
          userId: string;
          name: string;
          email: string | null;
          avatar: string | null;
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
          u."email",
          u."avatar",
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
      `,
      prisma.$queryRaw<Array<{ paymentsCount: number; paymentsTotal: number }>>`
        SELECT
          COUNT(*)::int AS "paymentsCount",
          COALESCE(SUM(p."amount"), 0)::float8 AS "paymentsTotal"
        FROM "payments" p
        WHERE p."tenantId" = ${tenantId}
          AND p."userId" IS NULL
          AND p."createdAt" >= ${start}
          AND p."createdAt" <= ${end}
      `,
    ]);

    const summary = rows.map((row) => ({
      userId: row.userId,
      name: row.name,
      email: row.email ?? null,
      avatar: row.avatar ?? null,
      role: row.role,
      ordersCount: Number(row.ordersCount ?? 0),
      salesTotal: Number(row.salesTotal ?? 0),
      cashAndTransferTotal: Number(row.cashAndTransferTotal ?? 0),
      debtTotal: Number(row.debtTotal ?? 0),
      paymentsCount: Number(row.paymentsCount ?? 0),
      paymentsTotal: Number(row.paymentsTotal ?? 0),
    }));

    const unassignedCount = Number(unassignedRows[0]?.paymentsCount ?? 0);
    if (unassignedCount > 0) {
      summary.push({
        userId: '__unassigned__',
        name: 'Sin responsable registrado',
        email: null,
        avatar: null,
        role: 'unknown',
        ordersCount: 0,
        salesTotal: 0,
        cashAndTransferTotal: 0,
        debtTotal: 0,
        paymentsCount: unassignedCount,
        paymentsTotal: Number(unassignedRows[0]?.paymentsTotal ?? 0),
      });
    }

    return summary;
  },
};

export default salesRepository;
