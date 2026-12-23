import { NextRequest } from "next/server";
import { getTenantContext, requireRoles, secureHeaders } from "@/backend/utils/routeGuard";
import heroSlidesController from "@/backend/crossCutting/settings/controllers/heroSlides.controller";

interface RouteParams {
  params: Promise<{ tenantId: string; slideId: string }>;
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const ctx = getTenantContext(req);
  const guard = requireRoles(ctx, ["admin", "superAdmin"]);
  if (guard) return guard;

  const { slideId } = await params;
  const body = await req.json();
  const res = await heroSlidesController.update(ctx.tenantId, slideId, body);
  return secureHeaders(res);
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const ctx = getTenantContext(req);
  const guard = requireRoles(ctx, ["admin", "superAdmin"]);
  if (guard) return guard;

  const { slideId } = await params;
  const res = await heroSlidesController.remove(ctx.tenantId, slideId);
  return secureHeaders(res);
}
