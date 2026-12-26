import { NextRequest } from 'next/server';
import prisma from '@/infrastructure/db/client';
import { apiResponse } from '@/backend/utils/apiResponse';
import {
  getTenantContext,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  await prisma.user.update({
    where: { userId: ctx.userId },
    data: { tokenVersion: { increment: 1 } },
  });

  return secureHeaders(apiResponse.success({ revoked: true }));
}
