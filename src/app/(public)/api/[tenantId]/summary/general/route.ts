import { type NextRequest, NextResponse } from 'next/server';
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';
import { handleApiError } from '@/backend/utils/handleApiError';
import dashboardController from '@/backend/aggregation/dashboard/controllers/dashboard.controller';

// ─── GET /api/[tenantId]/summary/general — Admin: daily summary & trend ─────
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

    const trendDays = req.nextUrl.searchParams.get('trendDays');
    const result = await dashboardController.getGeneralStats(tenantId, { trendDays });
    return secureHeaders(result);
  } catch (error) {
    return handleApiError(error);
  }
}
