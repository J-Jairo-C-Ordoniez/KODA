import { NextRequest } from "next/server";
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from "@/backend/utils/routeGuard";
import heroSlidesController from "@/backend/crossCutting/settings/controllers/heroSlides.controller";

interface RouteParams {
  params: Promise<{ tenantId: string; slideId: string }>;
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const { tenantId, slideId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const guard = requireRoles(ctx, ["admin", "superAdmin"]);
  if (guard) return guard;

  const body = await req.json();
  const res = await heroSlidesController.update(ctx.tenantId, slideId, body);
  return secureHeaders(res);
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const { tenantId, slideId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const guard = requireRoles(ctx, ["admin", "superAdmin"]);
  if (guard) return guard;

  const res = await heroSlidesController.remove(ctx.tenantId, slideId);
  return secureHeaders(res);
}
