import { type NextRequest, NextResponse } from "next/server";
import storefrontController from "@/backend/aggregation/storefront/controllers/storefront.controller";
import { parsePublicCatalogFilters } from "@/backend/aggregation/storefront/storefront.validation";
import { handleApiError } from "@/backend/utils/handleApiError";
import { enforcePublicStorefrontRateLimit } from "@/backend/utils/publicStorefrontRateLimit";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
): Promise<NextResponse> {
  const rateLimitResponse = await enforcePublicStorefrontRateLimit(req, "catalog");
  if (rateLimitResponse) return rateLimitResponse;

  const { slug } = await params;
  try {
    return storefrontController.getCatalog(slug, parsePublicCatalogFilters(req.nextUrl.searchParams));
  } catch (error) {
    return handleApiError(error);
  }
}
