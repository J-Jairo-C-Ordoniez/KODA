import { NextRequest, NextResponse } from 'next/server';
import policyController from '@/backend/crossCutting/policies/controllers/policy.controller';
import { handleApiError } from '@/backend/utils/handleApiError';
import {
  getSessionContext,
  requireSuperAdmin,
} from '@/backend/utils/routeGuard';

// ─── GET /api/legal — Public: retrieve latest policy ──────────────────────────
export async function GET(): Promise<NextResponse> {
  return policyController.getLatestPolicy();
}

// ─── POST /api/legal — SuperAdmin only: update policy ─────────────────────────
export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const ctx = await getSessionContext();
    const guard = requireSuperAdmin(ctx);
    if (guard) return guard;

    const data = await req.json();
    return await policyController.updatePolicy(data);
  } catch (error) {
    return handleApiError(error);
  }
}