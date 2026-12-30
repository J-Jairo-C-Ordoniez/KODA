import { type NextRequest, NextResponse } from 'next/server';
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';
import { handleApiError } from '@/backend/utils/handleApiError';
import dashboardController from '@/backend/aggregation/dashboard/controllers/dashboard.controller';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
): Promise<NextResponse> {
  try {
    const { tenantId } = await params;
    const ctx = getTenantContext(req);

    const tenantGuard = requireTenantContext(ctx, tenantId);
    if (tenantGuard) return tenantGuard;

    const roleGuard = requireRoles(ctx, ['admin', 'superAdmin']);
    if (roleGuard) return roleGuard;

    const period = req.nextUrl.searchParams.get('period');
    const page = req.nextUrl.searchParams.get('page');
    const limit = req.nextUrl.searchParams.get('limit');
    const result = await dashboardController.getPaymentsHistoryStats(tenantId, {
      period,
      page,
      limit,
    });
    return secureHeaders(result);
  } catch (error) {
    return handleApiError(error);
  }
}
