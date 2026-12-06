import { NextRequest, NextResponse } from "next/server";
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from "@/backend/utils/routeGuard";
import customerController from "@/backend/core/customers/controllers/customer.controller";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const url = new URL(req.url);
  const page = Number(url.searchParams.get("page") || "1");
  const limit = Number(url.searchParams.get("limit") || "50");

  const result = (await customerController.getCustomers(ctx.tenantId, {
    page,
    limit,
  })) as NextResponse;
  return secureHeaders(result);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const ctx = getTenantContext(req);
  const tenantGuard = requireTenantContext(ctx, tenantId);
  if (tenantGuard) return tenantGuard;

  const denied = requireRoles(ctx, ["admin", "superAdmin"]);
  if (denied) return denied;

  const body = await req.json();
  const result = (await customerController.createCustomer(
    ctx.tenantId,
    body
  )) as NextResponse;
  return secureHeaders(result);
}
