import { NextRequest, NextResponse } from 'next/server';
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';
import { handleApiError } from '@/backend/utils/handleApiError';
import customerController from '@/backend/core/customers/controllers/customer.controller';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; customerId: string }> }
) {
  try {
    const { tenantId, customerId } = await params;
    const ctx = getTenantContext(req);
    const tenantGuard = requireTenantContext(ctx, tenantId);
    if (tenantGuard) return tenantGuard;

    const denied = requireRoles(ctx, ['admin', 'employee', 'superAdmin']);
    if (denied) return denied;

    if (!ctx.userId) {
      return secureHeaders(
        NextResponse.json(
          { success: false, error: 'Se requiere un usuario autenticado para registrar el abono' },
          { status: 401 }
        )
      );
    }

    const body = await req.json();
    const result = (await customerController.registerPayment(ctx.tenantId, customerId, {
      ...body,
      userId: ctx.userId,
    })) as NextResponse;
    return secureHeaders(result);
  } catch (error) {
    return handleApiError(error);
  }
}
