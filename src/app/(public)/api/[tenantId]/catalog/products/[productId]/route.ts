import { NextRequest } from 'next/server';
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';
import productController from '@/backend/core/catalog/controllers/product.controller';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; productId: string }> }
) {
  const { tenantId, productId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const includeCost = ctx.role !== 'employee';
  const res = await productController.getProductById(ctx.tenantId, productId, includeCost);
  return secureHeaders(res);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; productId: string }> }
) {
  const { tenantId, productId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const guard = requireRoles(ctx, ['admin', 'superAdmin']);
  if (guard) return guard;

  const data = await req.json();
  const res = await productController.updateProduct(ctx.tenantId, productId, data);
  return secureHeaders(res);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; productId: string }> }
) {
  const { tenantId, productId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const guard = requireRoles(ctx, ['admin', 'superAdmin']);
  if (guard) return guard;

  const res = await productController.deleteProduct(ctx.tenantId, productId);
  return secureHeaders(res);
}
