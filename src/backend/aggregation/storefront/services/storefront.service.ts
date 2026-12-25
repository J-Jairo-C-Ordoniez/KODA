import { cache } from "react";
import type { Prisma, SubscriptionStatus } from "@prisma/client";
import { NotFoundError } from "@/backend/utils/appError";
import storefrontRepository from "../repositories/storefront.repository";
import type {
  StoreCatalogFacets,
  StoreCatalogFilters,
  StoreCatalogResponse,
  StoreCategoryFacet,
  StoreFacetOption,
  StorefrontAboutData,
  StorefrontProfile,
  StorefrontProfileInternal,
  StorefrontSocialLinks,
  StoreGender,
  StoreHeroSlideItem,
  StoreProductCardItem,
  StoreVariantDetail,
} from "../types";

const APPAREL_SIZE_ORDER = ["XXXS", "XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "UNICA", "ÚNICA"];

function formatLabel(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
}

function compareSizes(a: string, b: string): number {
  const upperA = a.trim().toUpperCase();
  const upperB = b.trim().toUpperCase();
  const idxA = APPAREL_SIZE_ORDER.indexOf(upperA);
  const idxB = APPAREL_SIZE_ORDER.indexOf(upperB);

  if (idxA !== -1 && idxB !== -1) return idxA - idxB;
  if (idxA !== -1) return -1;
  if (idxB !== -1) return 1;

  const numA = Number(upperA);
  const numB = Number(upperB);
  if (!Number.isNaN(numA) && !Number.isNaN(numB)) return numA - numB;

  return upperA.localeCompare(upperB, "es");
}

function sumStock(inventories: Array<{ stock: number }>): number {
  return inventories.reduce((acc, inv) => acc + inv.stock, 0);
}

const MAX_PUBLIC_PURCHASE_QUANTITY = 3;

function toPublicStock(inventories: Array<{ stock: number }>): number {
  return Math.min(MAX_PUBLIC_PURCHASE_QUANTITY, Math.max(0, sumStock(inventories)));
}

function normalizeSocialLinks(value: Prisma.JsonValue | null | undefined): StorefrontSocialLinks | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const normalized: StorefrontSocialLinks = {};
  for (const [key, raw] of Object.entries(value)) {
    if (typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (/^https?:\/\//i.test(trimmed)) {
      normalized[key] = trimmed;
    }
  }
  return Object.keys(normalized).length > 0 ? normalized : null;
}

const EMPTY_FACETS: StoreCatalogFacets = {
  categories: [],
  colors: [],
  sizes: [],
};

const PUBLIC_STOREFRONT_STATUSES = new Set<SubscriptionStatus>([
  "active",
  "pastDue",
  "mora",
]);

const getCachedProfileBySlug = cache(async (cleanSlug: string): Promise<StorefrontProfileInternal | null> => {
  const tenant = await storefrontRepository.findProfileBySlug(cleanSlug);

  if (!tenant || !PUBLIC_STOREFRONT_STATUSES.has(tenant.status)) {
    return null;
  }

  const about = tenant.aboutUs[0];

  return {
    tenantId: tenant.tenantId,
    slug: tenant.slug,
    businessName: tenant.businessName,
    description: tenant.description,
    type: tenant.type,
    whatsApp: tenant.whatsApp,
    logo: about?.logo ?? null,
    socialLinks: normalizeSocialLinks(about?.socialLinks),
    createdAt: tenant.createdAt,
  };
});

const getCachedVariantDetail = cache(
  async (slug: string, variantId: string): Promise<StoreVariantDetail> => {
    const profile = await storefrontService.requireActiveStorefront(slug);
    const variant = await storefrontRepository.findVariantDetail(profile.tenantId, variantId);

    if (!variant) {
      throw new NotFoundError("La prenda solicitada no se encuentra disponible.");
    }

    return {
      variantId: variant.variantId,
      name: variant.name,
      sku: variant.sku,
      color: variant.color,
      size: variant.size,
      price: Number(variant.price),
      stock: toPublicStock(variant.inventories),
      images: variant.images,
      product: {
        productId: variant.product.productId,
        name: variant.product.name,
        description: variant.product.description,
        gender: variant.product.gender as StoreGender,
        category: variant.product.category,
        variants: variant.product.variants.map((sibling) => ({
          variantId: sibling.variantId,
          name: sibling.name,
          sku: sibling.sku,
          color: sibling.color,
          size: sibling.size,
          price: Number(sibling.price),
          stock: toPublicStock(sibling.inventories),
          images: sibling.images,
        })),
      },
    };
  }
);

const storefrontService = {
  async getStorefrontProfile(slug: string): Promise<StorefrontProfile | null> {
    const cleanSlug = slug.trim();
    if (!cleanSlug) return null;
    const profile = await getCachedProfileBySlug(cleanSlug);
    if (!profile) return null;
    return {
      slug: profile.slug,
      businessName: profile.businessName,
      description: profile.description,
      type: profile.type,
      whatsApp: profile.whatsApp,
      logo: profile.logo,
      socialLinks: profile.socialLinks,
    };
  },

  async getStorefrontAboutData(slug: string): Promise<StorefrontAboutData | null> {
    const cleanSlug = slug.trim();
    if (!cleanSlug) return null;
    const profile = await getCachedProfileBySlug(cleanSlug);
    if (!profile) return null;

    const summary = await storefrontRepository.findAboutSummaryByTenant(profile.tenantId);
    const featuredBanner =
      summary.featuredBanner?.imageUrl?.trim()
        ? {
            src: summary.featuredBanner.imageUrl.trim(),
            alt:
              summary.featuredBanner.imageAlt?.trim() ||
              summary.featuredBanner.label?.trim() ||
              profile.businessName,
          }
        : null;

    const featuredImages = summary.featuredVariants.flatMap((variant) => {
      const src = variant.images[0]?.content?.trim();
      if (!src) return [];
      const label = variant.product.name || variant.name;
      return [
        {
          variantId: variant.variantId,
          src,
          alt: `${label} — ${profile.businessName}`,
          label,
        },
      ];
    });

    return {
      memberSinceYear: profile.createdAt.getFullYear(),
      productCount: summary.productCount,
      categoryCount: summary.categoryCount,
      featuredBanner,
      featuredImages,
      categories: summary.categories.map((cat) => ({
        categoryId: cat.categoryId,
        name: cat.name,
        count: cat._count.products,
      })),
    };
  },

  async requireActiveStorefront(slug: string): Promise<StorefrontProfileInternal> {
    const cleanSlug = slug.trim();
    const profile = cleanSlug ? await getCachedProfileBySlug(cleanSlug) : null;
    if (!profile) {
      throw new NotFoundError("La tienda solicitada no existe o no está disponible.");
    }
    return profile;
  },

  async getStorefrontHeroSlides(tenantId: string): Promise<StoreHeroSlideItem[]> {
    const slides = await storefrontRepository.findHeroSlidesByTenant(tenantId);
    const mapped: StoreHeroSlideItem[] = [];

    for (const slide of slides) {
      if (slide.kind === "image" && slide.imageUrl?.trim()) {
        const label = slide.label?.trim() || "Destacado";
        mapped.push({
          id: slide.slideId,
          kind: "image",
          label,
          image: {
            src: slide.imageUrl.trim(),
            alt: slide.imageAlt?.trim() || label,
          },
        });
      } else if (slide.kind === "text" && slide.title?.trim()) {
        mapped.push({
          id: slide.slideId,
          kind: "text",
          variant: slide.variant === "gradient" ? "gradient" : "solid",
          title: slide.title.trim(),
        });
      }
    }

    return mapped;
  },

  async getStorefrontHeroSlidesBySlug(slug: string): Promise<StoreHeroSlideItem[]> {
    const profile = await this.requireActiveStorefront(slug);
    return this.getStorefrontHeroSlides(profile.tenantId);
  },

  async getCatalogFacets(
    tenantId: string,
    filters: Pick<
      StoreCatalogFilters,
      "category" | "gender" | "colors" | "sizes" | "recentDays" | "search"
    > = {}
  ): Promise<StoreCatalogFacets> {
    const filtersWithout = (excluded: "category" | "colors" | "sizes") => ({
      category: excluded === "category" ? undefined : filters.category,
      gender: filters.gender,
      colors: excluded === "colors" ? [] : filters.colors,
      sizes: excluded === "sizes" ? [] : filters.sizes,
      recentDays: filters.recentDays,
      search: filters.search,
    });

    const [categoryProducts, colorGroups, sizeGroups] = await Promise.all([
      storefrontRepository.groupCatalogVariantsByProduct({
        tenantId,
        filters: filtersWithout("category"),
      }),
      storefrontRepository.groupCatalogVariantsByColor({
        tenantId,
        filters: filtersWithout("colors"),
      }),
      storefrontRepository.groupCatalogVariantsBySize({
        tenantId,
        filters: filtersWithout("sizes"),
      }),
    ]);
    const categoryPreviews = await storefrontRepository.findCategoryPreviewsForProducts(
      tenantId,
      categoryProducts.map((entry) => entry.productId)
    );

    const productCounts = new Map(
      categoryProducts.map((entry) => [entry.productId, entry._count._all])
    );
    const categoryMap = new Map<
      string,
      { categoryId: string; name: string; icon: string | null; image: string | null; count: number }
    >();
    const colorMap = new Map<string, { label: string; count: number }>();
    const sizeMap = new Map<string, { label: string; count: number }>();

    // Each aggregate keeps the active filters but omits its own filter.
    for (const product of categoryPreviews) {
      const count = productCounts.get(product.productId) ?? 0;
      const current = categoryMap.get(product.category.categoryId);
      categoryMap.set(product.category.categoryId, {
        categoryId: product.category.categoryId,
        name: product.category.name,
        icon: product.category.icon,
        image: current?.image ?? product.variants[0]?.images[0]?.content ?? null,
        count: (current?.count ?? 0) + count,
      });
    }

    for (const entry of colorGroups) {
      const rawColor = entry.color.trim();
      if (rawColor) {
        const key = rawColor.toLowerCase();
        const existing = colorMap.get(key);
        if (existing) {
          existing.count += entry._count._all;
        } else {
          colorMap.set(key, { label: formatLabel(rawColor), count: entry._count._all });
        }
      }
    }

    for (const entry of sizeGroups) {
      const rawSize = entry.size.trim();
      if (rawSize) {
        const key = rawSize.toUpperCase();
        const existing = sizeMap.get(key);
        if (existing) {
          existing.count += entry._count._all;
        } else {
          sizeMap.set(key, { label: key, count: entry._count._all });
        }
      }
    }

    const categoryFacets: StoreCategoryFacet[] = Array.from(categoryMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name, "es")
    );

    const colorFacets: StoreFacetOption[] = Array.from(colorMap.entries())
      .map(([value, meta]) => ({
        value,
        label: meta.label,
        count: meta.count,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "es"));

    const sizeFacets: StoreFacetOption[] = Array.from(sizeMap.entries())
      .map(([, meta]) => ({
        value: meta.label,
        label: meta.label,
        count: meta.count,
      }))
      .sort((a, b) => compareSizes(a.value, b.value));

    return {
      categories: categoryFacets,
      colors: colorFacets,
      sizes: sizeFacets,
    };
  },

  async getStorefrontCatalogForProfile(
    profile: StorefrontProfileInternal,
    filters: StoreCatalogFilters = {}
  ): Promise<StoreCatalogResponse> {
    const {
      category,
      gender,
      colors = [],
      sizes = [],
      recentDays,
      includeFacets = true,
      search,
      sort = "popular",
      page = 1,
      limit = 12,
    } = filters;

    const safePage = Number.isSafeInteger(page) ? Math.min(1_000, Math.max(1, page)) : 1;
    const safeLimit = Number.isSafeInteger(limit) ? Math.min(48, Math.max(1, limit)) : 12;

    const catalogFilters = {
      category,
      gender,
      colors,
      sizes,
      recentDays,
      search,
    };

    const skip = (safePage - 1) * safeLimit;
    const variants = await storefrontRepository.findCatalogVariants({
      tenantId: profile.tenantId,
      filters: catalogFilters,
      sort,
      skip,
      take: safeLimit,
    });

    const needsCount = safePage > 1 || variants.length === safeLimit;
    const [total, facets] = await Promise.all([
      needsCount
        ? storefrontRepository.countCatalogVariants({
            tenantId: profile.tenantId,
            filters: catalogFilters,
          })
        : Promise.resolve(variants.length),
      includeFacets
        ? this.getCatalogFacets(profile.tenantId, catalogFilters)
        : Promise.resolve(EMPTY_FACETS),
    ]);

    const items: StoreProductCardItem[] = variants.map((v) => ({
      variantId: v.variantId,
      productId: v.productId,
      name: v.name,
      sku: v.sku,
      color: v.color,
      size: v.size,
      price: Number(v.price),
      stock: toPublicStock(v.inventories),
      images: v.images,
      product: {
        productId: v.product.productId,
        name: v.product.name,
        description: v.product.description,
        gender: v.product.gender as StoreGender,
        category: v.product.category,
      },
    }));

    return {
      items,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      facets,
    };
  },

  async getStorefrontCatalog(
    slug: string,
    filters: StoreCatalogFilters = {}
  ): Promise<StoreCatalogResponse> {
    const profile = await this.requireActiveStorefront(slug);
    return this.getStorefrontCatalogForProfile(profile, filters);
  },

  async getStorefrontVariantDetail(slug: string, variantId: string): Promise<StoreVariantDetail> {
    return getCachedVariantDetail(slug, variantId);
  },
};

export default storefrontService;
