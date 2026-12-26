import { NextRequest, NextResponse } from 'next/server';
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';
import { handleApiError } from '@/backend/utils/handleApiError';
import customerController from '@/backend/core/customers/controllers/customer.controller';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; customerId: string }> }
) {
  try {
    const { tenantId, customerId } = await params;
    const ctx = getTenantContext(req);
    const tenantGuard = requireTenantContext(ctx, tenantId);
    if (tenantGuard) return tenantGuard;

    const denied = requireRoles(ctx, ['admin', 'superAdmin']);
    if (denied) return denied;

    const body = await req.json();
    const result = (await customerController.updateCustomer(
      ctx.tenantId,
      customerId,
      body
    )) as NextResponse;
    return secureHeaders(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; customerId: string }> }
) {
  try {
    const { tenantId, customerId } = await params;
    const ctx = getTenantContext(req);
    const tenantGuard = requireTenantContext(ctx, tenantId);
    if (tenantGuard) return tenantGuard;

    const denied = requireRoles(ctx, ['admin', 'superAdmin']);
    if (denied) return denied;

    const result = (await customerController.deleteCustomer(
      ctx.tenantId,
      customerId
    )) as NextResponse;
    return secureHeaders(result);
  } catch (error) {
    return handleApiError(error);
  }
}
