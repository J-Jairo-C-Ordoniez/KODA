import { NextResponse } from 'next/server';
import tenantController from '@/backend/crossCutting/tenants/controllers/tenant.controller';
import {
  getSessionContext,
  requireSuperAdmin,
  secureHeaders,
} from '@/backend/utils/routeGuard';

// ─── GET /api/tenants/mrr — SuperAdmin only: monthly recurring revenue ────────
export async function GET(): Promise<NextResponse> {
  const ctx = await getSessionContext();
  const guard = requireSuperAdmin(ctx);
  if (guard) return guard;

  const result = await tenantController.getMonthlyIncomes();
  return secureHeaders(result as NextResponse);
}
