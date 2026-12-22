import { cache } from "react";
import type { Prisma, SubscriptionStatus } from "@prisma/client";
import { NotFoundError } from "@/backend/utils/appError";
import storefrontRepository, {
  buildCatalogWhereClause,
} from "../repositories/storefront.repository";
import type {
  StoreCatalogFacets,
  StoreCatalogFilters,
  StoreCatalogResponse,
  StoreCategoryFacet,
  StoreFacetOption,
  StorefrontProfile,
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

function normalizeSocialLinks(value: Prisma.JsonValue | null | undefined): StorefrontSocialLinks | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as StorefrontSocialLinks;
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

const getCachedProfileBySlug = cache(async (cleanSlug: string): Promise<StorefrontProfile | null> => {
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
      stock: sumStock(variant.inventories),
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
          stock: sumStock(sibling.inventories),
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
    return getCachedProfileBySlug(cleanSlug);
  },

  async requireActiveStorefront(slug: string): Promise<StorefrontProfile> {
    const profile = await this.getStorefrontProfile(slug);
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

  async getCatalogFacets(tenantId: string): Promise<StoreCatalogFacets> {
    const [categories, activeVariants] = await Promise.all([
      storefrontRepository.findCatalogCategories(tenantId),
      storefrontRepository.findActiveVariantsForFacets(tenantId),
    ]);

    const categoryCounts = new Map<string, number>();
    const categoryImages = new Map<string, string>();
    const colorMap = new Map<string, { label: string; count: number }>();
    const sizeMap = new Map<string, { label: string; count: number }>();

    for (const v of activeVariants) {
      const catId = v.product.categoryId;
      categoryCounts.set(catId, (categoryCounts.get(catId) ?? 0) + 1);

      const primaryImage = v.images[0]?.content;
      if (primaryImage && !categoryImages.has(catId)) {
        categoryImages.set(catId, primaryImage);
      }

      const rawColor = v.color.trim();
      if (rawColor) {
        const key = rawColor.toLowerCase();
        const existing = colorMap.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          colorMap.set(key, { label: formatLabel(rawColor), count: 1 });
        }
      }

      const rawSize = v.size.trim();
      if (rawSize) {
        const key = rawSize.toUpperCase();
        const existing = sizeMap.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          sizeMap.set(key, { label: key, count: 1 });
        }
      }
    }

    const categoryFacets: StoreCategoryFacet[] = categories
      .map((cat) => ({
        categoryId: cat.categoryId,
        name: cat.name,
        icon: cat.icon,
        image: categoryImages.get(cat.categoryId) ?? null,
        count: categoryCounts.get(cat.categoryId) ?? 0,
      }))
      .filter((cat) => cat.count > 0);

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
    profile: StorefrontProfile,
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

    const safePage = Math.max(1, page);
    const safeLimit = Math.min(48, Math.max(1, limit));

    const whereClause = buildCatalogWhereClause(profile.tenantId, {
      category,
      gender,
      colors,
      sizes,
      recentDays,
      search,
    });

    const skip = (safePage - 1) * safeLimit;
    const variants = await storefrontRepository.findCatalogVariants({
      where: whereClause,
      sort,
      skip,
      take: safeLimit,
    });

    const needsCount = safePage > 1 || variants.length === safeLimit;
    const [total, facets] = await Promise.all([
      needsCount
        ? storefrontRepository.countCatalogVariants(whereClause)
        : Promise.resolve(variants.length),
      includeFacets ? this.getCatalogFacets(profile.tenantId) : Promise.resolve(EMPTY_FACETS),
    ]);

    const items: StoreProductCardItem[] = variants.map((v) => ({
      variantId: v.variantId,
      productId: v.productId,
      name: v.name,
      sku: v.sku,
      color: v.color,
      size: v.size,
      price: Number(v.price),
      popularity: v.popularity,
      stock: sumStock(v.inventories),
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
