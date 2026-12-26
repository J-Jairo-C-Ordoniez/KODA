import { NextRequest, NextResponse } from "next/server";
import {
  getTenantContext,
  requireRoles,
  requireTenantContext,
  secureHeaders,
} from "@/backend/utils/routeGuard";
import { handleApiError } from "@/backend/utils/handleApiError";
import customerController from "@/backend/core/customers/controllers/customer.controller";

function parsePagination(url: URL): { page: number; limit: number } {
  const rawPage = Number(url.searchParams.get("page") ?? "1");
  const rawLimit = Number(url.searchParams.get("limit") ?? "50");
  const page = Number.isFinite(rawPage) ? Math.max(1, Math.floor(rawPage)) : 1;
  const limit = Number.isFinite(rawLimit)
    ? Math.min(100, Math.max(1, Math.floor(rawLimit)))
    : 50;
  return { page, limit };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  try {
    const { tenantId } = await params;
    const ctx = getTenantContext(req);
    const tenantGuard = requireTenantContext(ctx, tenantId);
    if (tenantGuard) return tenantGuard;

    const url = new URL(req.url);
    const { page, limit } = parsePagination(url);
    const paginated = url.searchParams.get("paginated") === "true";
    const rawFilter = url.searchParams.get("filter");
    const filter =
      rawFilter === "with-debt" || rawFilter === "paid" || rawFilter === "all"
        ? rawFilter
        : undefined;
    const search = url.searchParams.get("search")?.trim() || undefined;

    if (paginated || filter || search) {
      const result = (await customerController.getCustomersPaginated(ctx.tenantId, {
        page,
        limit,
        filter,
        search,
      })) as NextResponse;
      return secureHeaders(result);
    }

    const result = (await customerController.getCustomers(ctx.tenantId, {
      page,
      limit,
    })) as NextResponse;
    return secureHeaders(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  try {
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
  } catch (error) {
    return handleApiError(error);
  }
}
