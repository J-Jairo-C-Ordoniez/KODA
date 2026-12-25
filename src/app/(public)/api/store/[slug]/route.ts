import { type NextRequest, NextResponse } from "next/server";
import storefrontController from "@/backend/aggregation/storefront/controllers/storefront.controller";
import {
  enforcePublicStorefrontRateLimit,
  setPublicStorefrontCache,
} from "@/backend/utils/publicStorefrontRateLimit";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
): Promise<NextResponse> {
  const rateLimitResponse = await enforcePublicStorefrontRateLimit(_req, "profile");
  if (rateLimitResponse) return rateLimitResponse;
  const { slug } = await params;
  return setPublicStorefrontCache(await storefrontController.getStorefront(slug), 60);
}
