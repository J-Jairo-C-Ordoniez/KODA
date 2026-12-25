import { type NextRequest, NextResponse } from "next/server";
import storefrontController from "@/backend/aggregation/storefront/controllers/storefront.controller";
import { parsePublicCatalogFilters } from "@/backend/aggregation/storefront/storefront.validation";
import { handleApiError } from "@/backend/utils/handleApiError";
import {
  enforcePublicStorefrontRateLimit,
  setPublicStorefrontCache,
} from "@/backend/utils/publicStorefrontRateLimit";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
): Promise<NextResponse> {
  const rateLimitResponse = await enforcePublicStorefrontRateLimit(req, "catalog");
  if (rateLimitResponse) return rateLimitResponse;

  const { slug } = await params;
  try {
    const response = await storefrontController.getCatalog(
      slug,
      parsePublicCatalogFilters(req.nextUrl.searchParams)
    );
    return setPublicStorefrontCache(response, 30);
  } catch (error) {
    return handleApiError(error);
  }
}
