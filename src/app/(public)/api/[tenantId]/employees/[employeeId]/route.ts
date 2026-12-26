import { NextRequest } from 'next/server';
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from '@/backend/utils/routeGuard';
import { handleApiError } from '@/backend/utils/handleApiError';
import employeeController from '@/backend/core/employees/controllers/employee.controller';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; employeeId: string }> }
) {
  try {
    const { tenantId, employeeId } = await params;
    const ctx = getTenantContext(req);
    const tenantGuard = requireTenantContext(ctx, tenantId);
    if (tenantGuard) return tenantGuard;

    const guard = requireRoles(ctx, ['admin', 'superAdmin']);
    if (guard) return guard;

    const data = await req.json();
    const res = await employeeController.updateEmployee(employeeId, ctx.tenantId, data);
    return secureHeaders(res);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; employeeId: string }> }
) {
  try {
    const { tenantId, employeeId } = await params;
    const ctx = getTenantContext(req);
    const tenantGuard = requireTenantContext(ctx, tenantId);
    if (tenantGuard) return tenantGuard;

    const guard = requireRoles(ctx, ['admin', 'superAdmin']);
    if (guard) return guard;

    const res = await employeeController.deleteEmployee(employeeId, ctx.tenantId);
    return secureHeaders(res);
  } catch (error) {
    return handleApiError(error);
  }
}
