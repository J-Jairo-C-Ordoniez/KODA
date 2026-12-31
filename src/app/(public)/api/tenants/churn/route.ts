import { NextRequest, NextResponse } from 'next/server';
import tenantController from '@/backend/crossCutting/tenants/controllers/tenant.controller';
import {
  getSessionContext,
  requireSuperAdmin,
  secureHeaders,
} from '@/backend/utils/routeGuard';

// ─── GET /api/tenants/churn — SuperAdmin only: churn metrics ──────────────────
export async function GET(req: NextRequest): Promise<NextResponse> {
  const ctx = await getSessionContext();
  const guard = requireSuperAdmin(ctx);
  if (guard) return guard;

  const type = req.nextUrl.searchParams.get('type') ?? 'MonthlyChurnCount';

  let result: NextResponse;
  if (type === 'ChurnRate') {
    result = (await tenantController.getChurnRate()) as NextResponse;
  } else {
    result = (await tenantController.getMonthlyChurnCount()) as NextResponse;
  }

  return secureHeaders(result);
}
