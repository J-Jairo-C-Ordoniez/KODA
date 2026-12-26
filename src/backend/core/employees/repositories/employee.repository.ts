import prisma from '@/infrastructure/db/client';

const employeeRepository = {
  async getEmployeesByTenant(tenantId: string) {
    const employees = await prisma.user.findMany({
      where: { tenantId, role: 'employee' },
      select: {
        userId: true,
        name: true,
        email: true,
        avatar: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { sales: true, payments: true }
        },
        sales: {
          select: {
            saleId: true,
            total: true,
            paymentMethod: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 50
        },
        payments: {
          select: {
            paymentId: true,
            amount: true,
            paymentMethod: true,
            note: true,
            createdAt: true,
            customer: {
              select: {
                name: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 50,
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (employees.length === 0) {
      return [];
    }

    const employeeIds = employees.map((e) => e.userId);
    const [salesAggregates, paymentsAggregates] = await Promise.all([
      prisma.sale.groupBy({
        by: ['userId'],
        where: {
          tenantId,
          userId: { in: employeeIds },
        },
        _sum: {
          total: true,
        },
      }),
      prisma.payment.groupBy({
        by: ['userId'],
        where: {
          tenantId,
          userId: { in: employeeIds },
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    const totalSalesByUserId = new Map<string, number>();
    for (const agg of salesAggregates) {
      totalSalesByUserId.set(agg.userId, Number(agg._sum.total ?? 0));
    }

    const totalPaymentsByUserId = new Map<string, number>();
    for (const agg of paymentsAggregates) {
      if (agg.userId) {
        totalPaymentsByUserId.set(agg.userId, Number(agg._sum.amount ?? 0));
      }
    }

    return employees.map((emp) => ({
      ...emp,
      totalSalesAmount: totalSalesByUserId.get(emp.userId) ?? 0,
      totalPaymentsAmount: totalPaymentsByUserId.get(emp.userId) ?? 0,
    }));
  },

  async getEmployeeById(userId: string, tenantId: string) {
    return prisma.user.findFirst({
      where: { userId, tenantId, role: 'employee' },
      select: {
        userId: true,
        name: true,
        email: true,
        avatar: true,
        isVerified: true,
        createdAt: true,
        _count: { select: { sales: true, payments: true } }
      }
    });
  },

  async createEmployee(data: { tenantId: string; name: string; email: string; password: string; avatar?: string }) {
    return prisma.user.create({
      data: {
        tenantId: data.tenantId,
        name: data.name,
        email: data.email,
        password: data.password,
        role: 'employee',
        avatar: data.avatar,
        isVerified: true
      },
      select: {
        userId: true,
        name: true,
        email: true,
        avatar: true,
        role: true,
        createdAt: true
      }
    });
  },

  async updateEmployee(
    userId: string,
    tenantId: string,
    data: {
      name?: string;
      email?: string;
      password?: string;
      avatar?: string;
      bumpTokenVersion?: boolean;
    }
  ) {
    const { bumpTokenVersion, ...fields } = data;
    return prisma.user.update({
      where: { userId, tenantId, role: 'employee' },
      data: {
        ...fields,
        ...(bumpTokenVersion ? { tokenVersion: { increment: 1 } } : {}),
      },
      select: {
        userId: true,
        name: true,
        email: true,
        avatar: true,
        updatedAt: true
      }
    });
  },

  async deleteEmployee(userId: string, tenantId: string) {
    return prisma.user.delete({
      where: { userId, tenantId, role: 'employee' }
    });
  },

  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }
};

export default employeeRepository;
