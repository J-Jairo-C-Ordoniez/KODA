import prisma from '@/infrastructure/db/client';
import { PaginationOptions } from '@/backend/core/sales/repositories/sales.repository';
import { CreateCustomerDTO, UpdateCustomerDTO, CustomerPaymentDTO } from '../types';
import { PaymentMethod } from '@prisma/client';
import { getBogotaDayBounds } from '@/backend/utils/dateRange';
import { OVERDUE_DEBT_DAYS } from '@/backend/core/inventory/constants';

const customerRepository = {
  async getCustomersByTenant(tenantId: string, { page = 1, limit = 50 }: PaginationOptions = {}) {
    const skip = (page - 1) * limit;
    return prisma.customer.findMany({
      where: { tenantId },
      select: {
        customerId: true,
        name: true,
        phone: true,
        totalDebt: true,
        createdAt: true,
        _count: {
          select: { sales: true, payments: true },
        },
      },
      orderBy: { totalDebt: 'desc' },
      skip,
      take: limit,
    });
  },

  async createCustomer(tenantId: string, data: CreateCustomerDTO) {
    return prisma.customer.create({
      data: { tenantId, name: data.name, phone: data.phone },
    });
  },

  async registerPayment(
    tenantId: string,
    customerId: string,
    data: CustomerPaymentDTO
  ) {
    if (!data.userId?.trim()) {
      throw new Error('El responsable del abono es obligatorio');
    }
    const responsibleUserId = data.userId.trim();

    return prisma.$transaction(
      async (tx) => {
        const customer = await tx.customer.findFirst({ where: { customerId, tenantId } });
        if (!customer) throw new Error('Cliente no encontrado');

        const amount = Number(data.amount);
        if (amount > Number(customer.totalDebt)) throw new Error('El abono supera la deuda actual');

        await tx.customer.update({
          where: { customerId },
          data: { totalDebt: { decrement: amount } },
        });

        return tx.payment.create({
          data: {
            tenantId,
            customerId,
            userId: responsibleUserId,
            amount,
            paymentMethod: data.paymentMethod as PaymentMethod,
            note: data.note,
          },
        });
      },
      {
        maxWait: 10000,
        timeout: 20000,
      }
    );
  },

  async getCustomersWithDebt(tenantId: string) {
    const result = await prisma.customer.aggregate({
      where: {
        tenantId,
        totalDebt: {
          gt: 0,
        },
      },
      _sum: {
        totalDebt: true,
      },
      _count: {
        tenantId: true,
      },
    });

    return {
      totalCustomersWithDebt: result._count.tenantId || 0,
      totalDebt: Number(result._sum.totalDebt || 0),
    };
  },

  async getTopDebtors(tenantId: string) {
    const cutoff = new Date(Date.now() - OVERDUE_DEBT_DAYS * 24 * 60 * 60 * 1000);

    // Antigüedad FIFO: los abonos cubren primero las ventas a crédito más antiguas.
    // El saldo actual (totalDebt) se compone de las ventas más recientes; si alguna porción
    // impaga supera OVERDUE_DEBT_DAYS, el cliente sigue vencido aunque haya abonado recientemente.
    const rows = await prisma.$queryRaw<
      Array<{
        id: string;
        name: string;
        phone: string;
        totalDebt: number;
        overdueAmount: number;
        oldestUnpaidAt: Date;
      }>
    >`
      WITH ranked_debt_sales AS (
        SELECT
          c."customerId",
          c."name",
          c."phone",
          c."totalDebt"::float8 AS "totalDebt",
          c."createdAt" AS "customerCreatedAt",
          s."createdAt" AS "saleCreatedAt",
          s."total"::float8 AS "saleTotal",
          COALESCE(
            SUM(s."total"::float8) OVER (
              PARTITION BY c."customerId"
              ORDER BY s."createdAt" DESC, s."saleId" DESC
              ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
            ),
            0
          ) AS "newerSalesSum"
        FROM "customers" c
        LEFT JOIN "sales" s
          ON s."customerId" = c."customerId"
          AND s."tenantId" = ${tenantId}
          AND s."paymentMethod"::text = 'debt'
        WHERE c."tenantId" = ${tenantId}
          AND c."totalDebt" > 0
      ),
      unpaid_slices AS (
        SELECT
          "customerId",
          "name",
          "phone",
          "totalDebt",
          "customerCreatedAt",
          "saleCreatedAt",
          CASE
            WHEN "saleCreatedAt" IS NULL THEN 0
            ELSE LEAST("saleTotal", GREATEST(0, "totalDebt" - "newerSalesSum"))
          END AS "unpaidAmount"
        FROM ranked_debt_sales
      )
      SELECT
        "customerId" AS "id",
        "name",
        "phone",
        "totalDebt",
        COALESCE(
          SUM(CASE WHEN "saleCreatedAt" < ${cutoff} THEN "unpaidAmount" ELSE 0 END),
          0
        )::float8 AS "overdueAmount",
        COALESCE(
          MIN(CASE WHEN "unpaidAmount" > 0 THEN "saleCreatedAt" END),
          "customerCreatedAt"
        ) AS "oldestUnpaidAt"
      FROM unpaid_slices
      GROUP BY "customerId", "name", "phone", "totalDebt", "customerCreatedAt"
      ORDER BY "totalDebt" DESC
      LIMIT 5
    `;

    const nowMs = Date.now();

    return rows.map((row) => {
      const oldestUnpaidAt = new Date(row.oldestUnpaidAt);
      const overdueAmount = Number(row.overdueAmount ?? 0);
      const daysPending = Math.max(0, Math.floor((nowMs - oldestUnpaidAt.getTime()) / (1000 * 60 * 60 * 24)));
      const isOverdue = overdueAmount > 0 || oldestUnpaidAt < cutoff;

      return {
        id: row.id,
        name: row.name,
        phone: row.phone,
        totalDebt: Number(row.totalDebt),
        overdueAmount,
        daysPending,
        isOverdue,
      };
    });
  },

  async updateCustomer(tenantId: string, customerId: string, data: UpdateCustomerDTO) {
    return prisma.customer.update({
      where: { customerId, tenantId },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.phone ? { phone: data.phone } : {}),
      },
    });
  },

  async deleteCustomer(tenantId: string, customerId: string) {
    return prisma.$transaction(async (tx) => {
      const customer = await tx.customer.findFirst({
        where: { customerId, tenantId },
        select: { totalDebt: true },
      });
      if (!customer) throw new Error('Cliente no encontrado');
      if (Number(customer.totalDebt) > 0) {
        throw new Error('No se puede eliminar un cliente con deuda pendiente');
      }
      return tx.customer.delete({ where: { customerId } });
    });
  },

  async getCustomerHistory(tenantId: string, customerId: string) {
    const customer = await prisma.customer.findFirst({
      where: { customerId, tenantId },
      select: { customerId: true, name: true, phone: true, totalDebt: true, createdAt: true },
    });

    if (!customer) throw new Error('Cliente no encontrado');

    const [sales, payments] = await Promise.all([
      prisma.sale.findMany({
        where: { tenantId, customerId },
        select: {
          saleId: true,
          total: true,
          paymentMethod: true,
          createdAt: true,
          items: {
            select: {
              quantity: true,
              priceAtSale: true,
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
          }
        },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.payment.findMany({
        where: { tenantId, customerId },
        select: {
          paymentId: true,
          amount: true,
          paymentMethod: true,
          createdAt: true,
          note: true,
          user: {
            select: { name: true },
          },
        },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    type HistoryEvent = {
      id: string;
      type: 'charge' | 'abono';
      amount: number;
      paymentMethod: string;
      createdAt: string;
      note?: string;
      receivedBy?: string | null;
      items?: Array<{
        name: string;
        quantity: number;
        price: number;
        originalPrice?: number;
        discountAmount?: number;
        discountType?: string | null;
      }>;
    };

    const events: HistoryEvent[] = [];

    sales.forEach((sale) => {
      events.push({
        id: sale.saleId,
        type: 'charge',
        amount: Number(sale.total),
        paymentMethod: sale.paymentMethod,
        createdAt: sale.createdAt.toISOString(),
        note: sale.paymentMethod === 'debt' ? 'Compra a crédito (Fiado)' : 'Compra al contado',
        items: sale.items.map((item) => ({
          name: `${item.variant.product.name} - ${item.variant.name}`,
          quantity: item.quantity,
          price: Number(item.finalPriceAtSale),
          originalPrice: Number(item.priceAtSale),
          discountAmount: Number(item.discountAmount),
          discountType: item.discountType,
        })),
      });
    });

    payments.forEach((payment) => {
      events.push({
        id: payment.paymentId,
        type: 'abono',
        amount: Number(payment.amount),
        paymentMethod: payment.paymentMethod,
        createdAt: payment.createdAt.toISOString(),
        note: payment.note || 'Abono a deuda',
        receivedBy: payment.user?.name ?? null,
      });
    });

    events.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    let runningDebt = 0;
    const timelineWithBalance = events.map((ev) => {
      if (ev.type === 'charge' && ev.paymentMethod === 'debt') {
        runningDebt += ev.amount;
      } else if (ev.type === 'abono') {
        runningDebt -= ev.amount;
      }
      return {
        ...ev,
        balanceAfter: Math.max(0, runningDebt),
      };
    });

    timelineWithBalance.reverse();

    return {
      customer: {
        customerId: customer.customerId,
        name: customer.name,
        phone: customer.phone,
        totalDebt: Number(customer.totalDebt),
        createdAt: customer.createdAt.toISOString(),
      },
      timeline: timelineWithBalance,
    };
  },

  async getSevereDebtsCount(tenantId: string): Promise<number> {
    const cutoff = new Date(Date.now() - OVERDUE_DEBT_DAYS * 24 * 60 * 60 * 1000);
    const rows = await prisma.$queryRaw<Array<{ count: number }>>`
      WITH ranked_debt_sales AS (
        SELECT
          c."customerId",
          c."totalDebt"::float8 AS "totalDebt",
          c."createdAt" AS "customerCreatedAt",
          s."createdAt" AS "saleCreatedAt",
          s."total"::float8 AS "saleTotal",
          COALESCE(
            SUM(s."total"::float8) OVER (
              PARTITION BY c."customerId"
              ORDER BY s."createdAt" DESC, s."saleId" DESC
              ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
            ),
            0
          ) AS "newerSalesSum"
        FROM "customers" c
        LEFT JOIN "sales" s
          ON s."customerId" = c."customerId"
          AND s."tenantId" = ${tenantId}
          AND s."paymentMethod"::text = 'debt'
        WHERE c."tenantId" = ${tenantId}
          AND c."totalDebt" > 0
      ),
      unpaid_slices AS (
        SELECT
          "customerId",
          "customerCreatedAt",
          "saleCreatedAt",
          CASE
            WHEN "saleCreatedAt" IS NULL THEN 0
            ELSE LEAST("saleTotal", GREATEST(0, "totalDebt" - "newerSalesSum"))
          END AS "unpaidAmount"
        FROM ranked_debt_sales
      ),
      customer_aging AS (
        SELECT
          "customerId",
          COALESCE(
            MIN(CASE WHEN "unpaidAmount" > 0 THEN "saleCreatedAt" END),
            "customerCreatedAt"
          ) AS "oldestUnpaidAt"
        FROM unpaid_slices
        GROUP BY "customerId", "customerCreatedAt"
      )
      SELECT COUNT(*)::int AS "count"
      FROM customer_aging
      WHERE "oldestUnpaidAt" < ${cutoff}
    `;

    return rows[0]?.count ?? 0;
  },

  async getPaymentsToday(tenantId: string) {
    const { start, end } = getBogotaDayBounds();
    return customerRepository.getPaymentsInPeriod(tenantId, start, end);
  },

  async getPaymentsInPeriod(tenantId: string, start: Date, end: Date) {
    const rows = await prisma.$queryRaw<
      Array<{
        totalRevenue: number;
        totalPayments: number;
        cashRevenue: number;
        transferRevenue: number;
      }>
    >`
      SELECT
        COALESCE(SUM(p."amount"), 0)::float8 AS "totalRevenue",
        COUNT(p."paymentId")::int AS "totalPayments",
        COALESCE(SUM(CASE WHEN p."paymentMethod"::text = 'cash' THEN p."amount" ELSE 0 END), 0)::float8 AS "cashRevenue",
        COALESCE(SUM(CASE WHEN p."paymentMethod"::text IN ('transfer', 'online') THEN p."amount" ELSE 0 END), 0)::float8 AS "transferRevenue"
      FROM "payments" p
      WHERE p."tenantId" = ${tenantId}
        AND p."createdAt" >= ${start}
        AND p."createdAt" <= ${end}
    `;

    const row = rows[0];
    return {
      totalRevenue: Number(row?.totalRevenue ?? 0),
      totalPayments: Number(row?.totalPayments ?? 0),
      cashRevenue: Number(row?.cashRevenue ?? 0),
      transferRevenue: Number(row?.transferRevenue ?? 0),
    };
  },

  async addDebt(tenantId: string, customerId: string, amount: number) {
    return prisma.customer.update({
      where: { customerId, tenantId },
      data: { totalDebt: { increment: amount } },
    });
  },
};

export default customerRepository;