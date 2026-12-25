import { NextRequest } from "next/server";
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from "@/backend/utils/routeGuard";
import heroSlidesController from "@/backend/crossCutting/settings/controllers/heroSlides.controller";

interface RouteParams {
  params: Promise<{ tenantId: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const res = await heroSlidesController.list(ctx.tenantId);
  return secureHeaders(res);
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const guard = requireRoles(ctx, ["admin", "superAdmin"]);
  if (guard) return guard;

  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const res = await heroSlidesController.createFromFormData(ctx.tenantId, formData);
    return secureHeaders(res);
  }

  const body = await req.json();
  const res = await heroSlidesController.createFromJson(ctx.tenantId, body);
  return secureHeaders(res);
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const guard = requireRoles(ctx, ["admin", "superAdmin"]);
  if (guard) return guard;

  const body = await req.json();
  const res = await heroSlidesController.reorder(ctx.tenantId, body);
  return secureHeaders(res);
}
