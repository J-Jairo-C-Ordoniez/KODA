import { NextRequest } from 'next/server';
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';
import variantController from '@/backend/core/catalog/controllers/variant.controller';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const includeCost = ctx.role !== 'employee';
  const sp = req.nextUrl.searchParams;
  const pageParam = sp.get('page');
  const limitParam = sp.get('limit');
  const productId = sp.get('productId') || undefined;
  const categoryId = sp.get('categoryId') || undefined;
  const search = sp.get('search')?.trim() || undefined;
  const activeOnly = sp.get('activeOnly') === 'true';
  const pagination =
    pageParam || limitParam || productId || categoryId || search || activeOnly
      ? {
          page: pageParam ? Number(pageParam) : undefined,
          limit: limitParam ? Number(limitParam) : undefined,
          productId,
          categoryId,
          search,
          activeOnly,
        }
      : undefined;

  const res = await variantController.getAllVariants(ctx.tenantId, includeCost, pagination);
  return secureHeaders(res);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const guard = requireRoles(ctx, ['admin', 'superAdmin']);
  if (guard) return guard;

  const data = await req.json();
  const res = await variantController.createVariant(ctx.tenantId, data);
  return secureHeaders(res);
}
