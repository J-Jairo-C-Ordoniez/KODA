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
  { params }: { params: Promise<{ tenantId: string; variantId: string }> }
) {
  const { tenantId, variantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const includeCost = ctx.role !== 'employee';
  const res = await variantController.getVariantById(ctx.tenantId, variantId, includeCost);
  return secureHeaders(res);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; variantId: string }> }
) {
  const { tenantId, variantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const guard = requireRoles(ctx, ['admin', 'superAdmin']);
  if (guard) return guard;

  const data = await req.json();
  const res = await variantController.updateVariant(ctx.tenantId, variantId, data, ctx.userId);
  return secureHeaders(res);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; variantId: string }> }
) {
  const { tenantId, variantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const guard = requireRoles(ctx, ['admin', 'superAdmin']);
  if (guard) return guard;

  const res = await variantController.deleteVariant(ctx.tenantId, variantId);
  return secureHeaders(res);
}
