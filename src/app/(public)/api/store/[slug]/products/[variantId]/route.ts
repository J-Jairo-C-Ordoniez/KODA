import { type NextRequest, NextResponse } from "next/server";
import storefrontController from "@/backend/aggregation/storefront/controllers/storefront.controller";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string; variantId: string }> }
): Promise<NextResponse> {
  const { slug, variantId } = await params;
  return storefrontController.getVariantDetail(slug, variantId);
}
