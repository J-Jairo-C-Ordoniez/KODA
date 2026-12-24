import { type NextRequest, NextResponse } from "next/server";
import storefrontController from "@/backend/aggregation/storefront/controllers/storefront.controller";
import { enforcePublicStorefrontRateLimit } from "@/backend/utils/publicStorefrontRateLimit";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string; variantId: string }> }
): Promise<NextResponse> {
  const rateLimitResponse = await enforcePublicStorefrontRateLimit(_req, "product");
  if (rateLimitResponse) return rateLimitResponse;
  const { slug, variantId } = await params;
  return storefrontController.getVariantDetail(slug, variantId);
}
