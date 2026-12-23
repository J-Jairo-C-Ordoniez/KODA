import { apiRequest } from "@/lib/apiClient";
import type {
  StoreCatalogFacets,
  StoreCatalogFilters,
  StoreCatalogResponse,
  StoreCategoryFacet,
  StoreFacetOption,
  StorefrontAboutCategory,
  StorefrontAboutData,
  StorefrontAboutImage,
  StorefrontProfile,
  StorefrontSocialLinks,
  StoreGender,
  StoreHeroSlideItem,
  StoreProductCardItem,
  StoreProductImage,
  StoreSortOption,
  StoreVariantDetail,
  StoreVariantSibling,
} from "@/backend/aggregation/storefront/types";

export type {
  StoreCatalogFacets,
  StoreCatalogFilters,
  StoreCatalogResponse,
  StoreCategoryFacet,
  StoreFacetOption,
  StorefrontAboutCategory,
  StorefrontAboutData,
  StorefrontAboutImage,
  StorefrontProfile,
  StorefrontSocialLinks,
  StoreGender,
  StoreHeroSlideItem,
  StoreProductCardItem,
  StoreProductImage,
  StoreSortOption,
  StoreVariantDetail,
  StoreVariantSibling,
};

export const STORE_API_ROUTES = {
  profile: (slug: string) => `/api/store/${encodeURIComponent(slug)}`,
  catalog: (slug: string) => `/api/store/${encodeURIComponent(slug)}/catalog`,
  heroSlides: (slug: string) => `/api/store/${encodeURIComponent(slug)}/hero-slides`,
  variant: (slug: string, variantId: string) =>
    `/api/store/${encodeURIComponent(slug)}/products/${encodeURIComponent(variantId)}`,
} as const;

export function buildCatalogQueryString(filters: StoreCatalogFilters = {}): string {
  const query = new URLSearchParams();

  if (filters.category?.trim()) query.set("category", filters.category.trim());
  if (filters.gender) query.set("gender", filters.gender);
  if (filters.colors && filters.colors.length > 0) {
    query.set("color", filters.colors.join(","));
  }
  if (filters.sizes && filters.sizes.length > 0) {
    query.set("size", filters.sizes.join(","));
  }
  if (filters.recentDays && filters.recentDays > 0) {
    query.set("recentDays", String(Math.floor(filters.recentDays)));
  }
  if (filters.includeFacets === false) {
    query.set("includeFacets", "false");
  }
  if (filters.search?.trim()) query.set("search", filters.search.trim());
  if (filters.sort && filters.sort !== "popular") query.set("sort", filters.sort);
  if (filters.page && filters.page > 1) query.set("page", String(filters.page));
  if (filters.limit) query.set("limit", String(filters.limit));

  return query.toString();
}

export const storeApi = {
  getProfile(slug: string, signal?: AbortSignal): Promise<StorefrontProfile> {
    return apiRequest<StorefrontProfile>(STORE_API_ROUTES.profile(slug), {
      signal,
      fallbackErrorMessage: "No pudimos cargar la información de la tienda.",
    });
  },

  getCatalog(
    slug: string,
    filters: StoreCatalogFilters = {},
    signal?: AbortSignal
  ): Promise<StoreCatalogResponse> {
    const qs = buildCatalogQueryString(filters);
    const url = qs
      ? `${STORE_API_ROUTES.catalog(slug)}?${qs}`
      : STORE_API_ROUTES.catalog(slug);

    return apiRequest<StoreCatalogResponse>(url, {
      signal,
      fallbackErrorMessage: "No pudimos cargar el catálogo en este momento.",
    });
  },

  getVariantDetail(
    slug: string,
    variantId: string,
    signal?: AbortSignal
  ): Promise<StoreVariantDetail> {
    return apiRequest<StoreVariantDetail>(STORE_API_ROUTES.variant(slug, variantId), {
      signal,
      fallbackErrorMessage: "No pudimos cargar esta prenda en este momento.",
    });
  },

  getHeroSlides(slug: string, signal?: AbortSignal): Promise<StoreHeroSlideItem[]> {
    return apiRequest<StoreHeroSlideItem[]>(STORE_API_ROUTES.heroSlides(slug), {
      signal,
      fallbackErrorMessage: "No pudimos cargar los banners de la tienda.",
    });
  },
};
