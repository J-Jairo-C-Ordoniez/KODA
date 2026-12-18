import { type NextRequest, NextResponse } from "next/server";
import storefrontController from "@/backend/aggregation/storefront/controllers/storefront.controller";
import type { StoreGender, StoreSortOption } from "@/backend/aggregation/storefront/types";

function parseListParam(searchParams: URLSearchParams, key: string): string[] {
  const values = searchParams.getAll(key);
  return values
    .flatMap((v) => v.split(","))
    .map((v) => v.trim())
    .filter(Boolean);
}

function parseOptionalNumber(raw: string | null): number | undefined {
  if (!raw || raw.trim() === "") return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

const VALID_GENDERS = new Set<StoreGender>(["hombre", "mujer", "mixto"]);
const VALID_SORTS = new Set<StoreSortOption>(["popular", "newest", "price_asc", "price_desc"]);

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
): Promise<NextResponse> {
  const { slug } = await params;
  const { searchParams } = req.nextUrl;

  const rawGender = searchParams.get("gender")?.trim().toLowerCase() ?? "";
  const rawSort = searchParams.get("sort")?.trim() ?? "popular";

  return storefrontController.getCatalog(slug, {
    category: searchParams.get("category") ?? undefined,
    gender: VALID_GENDERS.has(rawGender as StoreGender) ? (rawGender as StoreGender) : undefined,
    colors: parseListParam(searchParams, "color"),
    sizes: parseListParam(searchParams, "size"),
    recentDays: parseOptionalNumber(searchParams.get("recentDays")),
    includeFacets: searchParams.get("includeFacets") !== "false",
    search: searchParams.get("search") ?? undefined,
    sort: VALID_SORTS.has(rawSort as StoreSortOption) ? (rawSort as StoreSortOption) : "popular",
    page: Number(searchParams.get("page")) || 1,
    limit: Number(searchParams.get("limit")) || 12,
  });
}
