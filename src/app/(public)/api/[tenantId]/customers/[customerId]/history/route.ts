import { NextRequest, NextResponse } from 'next/server';
import {
  getTenantContext,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';
import { handleApiError } from '@/backend/utils/handleApiError';
import customerController from '@/backend/core/customers/controllers/customer.controller';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; customerId: string }> }
) {
  try {
    const { tenantId, customerId } = await params;
    const ctx = getTenantContext(req);
    const tenantGuard = requireTenantContext(ctx, tenantId);
    if (tenantGuard) return tenantGuard;

    const result = (await customerController.getCustomerHistory(
      ctx.tenantId,
      customerId
    )) as NextResponse;
    return secureHeaders(result);
  } catch (error) {
    return handleApiError(error);
  }
}
