import { NextRequest } from "next/server";
import { getTenantContext, requireRoles, secureHeaders } from "@/backend/utils/routeGuard";
import heroSlidesController from "@/backend/crossCutting/settings/controllers/heroSlides.controller";

export async function GET(req: NextRequest) {
  const ctx = getTenantContext(req);
  const res = await heroSlidesController.list(ctx.tenantId);
  return secureHeaders(res);
}

export async function POST(req: NextRequest) {
  const ctx = getTenantContext(req);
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

export async function PATCH(req: NextRequest) {
  const ctx = getTenantContext(req);
  const guard = requireRoles(ctx, ["admin", "superAdmin"]);
  if (guard) return guard;

  const body = await req.json();
  const res = await heroSlidesController.reorder(ctx.tenantId, body);
  return secureHeaders(res);
}
