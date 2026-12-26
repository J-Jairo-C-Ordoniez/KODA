import { NextRequest, NextResponse } from 'next/server';
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';
import { handleApiError } from '@/backend/utils/handleApiError';
import salesController from '@/backend/core/sales/controllers/sales.controller';

function parsePagination(url: URL): { page: number; limit: number } {
  const rawPage = Number(url.searchParams.get('page') ?? '1');
  const rawLimit = Number(url.searchParams.get('limit') ?? '50');
  const page = Number.isFinite(rawPage) ? Math.max(1, Math.floor(rawPage)) : 1;
  const limit = Number.isFinite(rawLimit)
    ? Math.min(100, Math.max(1, Math.floor(rawLimit)))
    : 50;
  return { page, limit };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  try {
    const { tenantId } = await params;
    const ctx = getTenantContext(req);
    const tenantGuard = requireTenantContext(ctx, tenantId);
    if (tenantGuard) return tenantGuard;

    const url = new URL(req.url);
    const { page, limit } = parsePagination(url);

    let result: NextResponse;

    if (ctx.role === 'employee') {
      result = (await salesController.getSalesByUser(ctx.tenantId, ctx.userId, {
        page,
        limit,
      })) as NextResponse;
    } else {
      const filterUserId = url.searchParams.get('userId')?.trim() || null;
      if (filterUserId) {
        result = (await salesController.getSalesByUser(ctx.tenantId, filterUserId, {
          page,
          limit,
        })) as NextResponse;
      } else {
        result = (await salesController.getSales(ctx.tenantId, {
          page,
          limit,
        })) as NextResponse;
      }
    }

    return secureHeaders(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  try {
    const { tenantId } = await params;
    const ctx = getTenantContext(req);
    const tenantGuard = requireTenantContext(ctx, tenantId);
    if (tenantGuard) return tenantGuard;

    const denied = requireRoles(ctx, ['admin', 'employee', 'superAdmin']);
    if (denied) return denied;

    const body = await req.json();
    const result = (await salesController.createSale(
      body,
      ctx.tenantId,
      ctx.userId
    )) as NextResponse;
    return secureHeaders(result);
  } catch (error) {
    return handleApiError(error);
  }
}
