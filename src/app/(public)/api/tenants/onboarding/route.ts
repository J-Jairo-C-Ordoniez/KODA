import { NextResponse } from 'next/server';
import tenantController from '@/backend/crossCutting/tenants/controllers/tenant.controller';
import {
  getSessionContext,
  requireSuperAdmin,
  secureHeaders,
} from '@/backend/utils/routeGuard';

// ─── GET /api/tenants/onboarding — SuperAdmin only: onboarding health ─────────
export async function GET(): Promise<NextResponse> {
  const ctx = await getSessionContext();
  const guard = requireSuperAdmin(ctx);
  if (guard) return guard;

  const result = await tenantController.getOnboardingHealth();
  return secureHeaders(result as NextResponse);
}
