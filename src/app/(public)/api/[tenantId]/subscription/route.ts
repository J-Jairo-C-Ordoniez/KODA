import { NextRequest } from 'next/server';
import prisma from '@/infrastructure/db/client';
import { apiResponse } from '@/backend/utils/apiResponse';
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const roleGuard = requireRoles(ctx, ['admin', 'superAdmin']);
  if (roleGuard) return roleGuard;

  const [subscription, plans] = await Promise.all([
    prisma.subscription.findUnique({
      where: { tenantId: ctx.tenantId },
      select: {
        subscriptionId: true,
        status: true,
        startDate: true,
        endDate: true,
        plan: {
          select: {
            planId: true,
            name: true,
            description: true,
            price: true,
            interval: true,
            feature: true,
          },
        },
        transactions: {
          select: {
            transactionId: true,
            amount: true,
            paymentDate: true,
            paymentMethod: true,
            reference: true,
          },
          orderBy: { paymentDate: 'desc' },
          take: 50,
        },
      },
    }),
    prisma.plan.findMany({
      select: {
        planId: true,
        name: true,
        description: true,
        price: true,
        interval: true,
        feature: true,
      },
      orderBy: { price: 'asc' },
    }),
  ]);

  const normalizedSubscription = subscription
    ? {
        subscriptionId: subscription.subscriptionId,
        status: subscription.status,
        startDate: subscription.startDate.toISOString(),
        endDate: subscription.endDate.toISOString(),
        daysRemaining: Math.ceil(
          (subscription.endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        ),
        plan: {
          ...subscription.plan,
          price: Number(subscription.plan.price),
        },
        transactions: subscription.transactions.map((tx) => ({
          transactionId: tx.transactionId,
          amount: Number(tx.amount),
          paymentDate: tx.paymentDate.toISOString(),
          paymentMethod: tx.paymentMethod,
          reference: tx.reference,
        })),
      }
    : null;

  const normalizedPlans = plans.map((plan) => ({
    ...plan,
    price: Number(plan.price),
  }));

  return secureHeaders(
    apiResponse.success({
      subscription: normalizedSubscription,
      plans: normalizedPlans,
    })
  );
}
