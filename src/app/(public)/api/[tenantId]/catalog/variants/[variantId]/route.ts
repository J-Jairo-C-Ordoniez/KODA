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

  const guard = requireRoles(ctx, ['admin', 'superAdmin', 'employee']);
  if (guard) return guard;

  const data = await req.json();

  if (ctx.role === 'employee') {
    const isPlainObject = data !== null && typeof data === 'object' && !Array.isArray(data);
    const keys = isPlainObject ? Object.keys(data) : [];
    const stockValue = isPlainObject ? Number((data as { stock?: unknown }).stock) : NaN;
    const isStockOnly =
      keys.length === 1 &&
      keys[0] === 'stock' &&
      Number.isInteger(stockValue) &&
      stockValue >= 0;

    if (!isStockOnly) {
      return secureHeaders(
        new Response(
          JSON.stringify({
            success: false,
            error: 'Solo tienes permiso para actualizar el stock de la variante',
            code: 'FORBIDDEN',
          }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        )
      );
    }

    const res = await variantController.updateVariant(
      ctx.tenantId,
      variantId,
      { stock: stockValue },
      ctx.userId
    );
    return secureHeaders(res);
  }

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
