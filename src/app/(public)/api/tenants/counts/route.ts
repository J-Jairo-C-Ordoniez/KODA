import { NextRequest, NextResponse } from 'next/server';
import tenantController from '@/backend/crossCutting/tenants/controllers/tenant.controller';
import {
  getSessionContext,
  requireSuperAdmin,
  secureHeaders,
} from '@/backend/utils/routeGuard';

// ─── GET /api/tenants/counts — SuperAdmin only: tenant count metrics ──────────
export async function GET(req: NextRequest): Promise<NextResponse> {
  const ctx = await getSessionContext();
  const guard = requireSuperAdmin(ctx);
  if (guard) return guard;

  const type = req.nextUrl.searchParams.get('type') ?? 'all';

  let result: NextResponse;
  if (type === 'active') {
    result = (await tenantController.countActiveTenants()) as NextResponse;
  } else if (type === 'suspended') {
    result = (await tenantController.countSuspendedTenants()) as NextResponse;
  } else {
    result = (await tenantController.countAllTenants()) as NextResponse;
  }

  return secureHeaders(result);
}
