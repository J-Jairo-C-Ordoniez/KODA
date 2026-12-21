import { cache } from "react";
import { type Prisma, Gender } from "@prisma/client";
import prisma from "@/infrastructure/db/client";
import { NotFoundError } from "@/backend/utils/appError";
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
  StoreSortOption,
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

function buildOrderBy(sort: StoreSortOption = "popular"): Prisma.VariantOrderByWithRelationInput[] {
  switch (sort) {
    case "newest":
      return [{ createdAt: "desc" }];
    case "price_asc":
      return [{ price: "asc" }, { popularity: "desc" }];
    case "price_desc":
      return [{ price: "desc" }, { popularity: "desc" }];
    case "popular":
    default:
      return [{ popularity: "desc" }, { createdAt: "desc" }];
  }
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

const getCachedProfileBySlug = cache(async (cleanSlug: string): Promise<StorefrontProfile | null> => {
  const tenant = await prisma.tenant.findUnique({
    where: { slug: cleanSlug },
    select: {
      tenantId: true,
      slug: true,
      businessName: true,
      description: true,
      type: true,
      whatsApp: true,
      status: true,
      aboutUs: {
        select: {
          logo: true,
          socialLinks: true,
        },
        take: 1,
      },
    },
  });

  if (!tenant || tenant.status === "suspended") {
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
    const slides = await prisma.storeHeroSlide.findMany({
      where: {
        tenantId,
        isActive: true,
      },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      select: {
        slideId: true,
        kind: true,
        label: true,
        imageUrl: true,
        imageAlt: true,
        title: true,
        variant: true,
      },
    });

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

  async getCatalogFacets(tenantId: string): Promise<StoreCatalogFacets> {
    const [categories, activeVariants] = await Promise.all([
      prisma.category.findMany({
        where: { tenantId },
        orderBy: { name: "asc" },
        select: {
          categoryId: true,
          name: true,
          icon: true,
        },
      }),
      prisma.variant.findMany({
        where: {
          isActive: true,
          inventories: {
            some: { stock: { gt: 0 } },
          },
          product: {
            tenantId,
            isPublic: true,
          },
        },
        orderBy: [{ popularity: "desc" }, { createdAt: "desc" }],
        select: {
          color: true,
          size: true,
          images: {
            orderBy: [{ isPrimary: "desc" }, { imageId: "asc" }],
            select: { content: true },
            take: 1,
          },
          product: {
            select: {
              categoryId: true,
            },
          },
        },
      }),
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

    const productFilter: Prisma.ProductWhereInput = {
      tenantId: profile.tenantId,
      isPublic: true,
    };

    if (category && category.trim().length > 0) {
      const cat = category.trim();
      productFilter.category = {
        is: {
          OR: [
            { categoryId: cat },
            { name: { equals: cat, mode: "insensitive" } },
          ],
        },
      };
    }

    if (gender && (gender === "hombre" || gender === "mujer" || gender === "mixto")) {
      productFilter.gender =
        gender === "mixto"
          ? Gender.mixto
          : { in: [gender as Gender, Gender.mixto] };
    }

    const andConditions: Prisma.VariantWhereInput[] = [];

    const cleanColors = colors.map((c) => c.trim()).filter(Boolean);
    if (cleanColors.length > 0) {
      andConditions.push({
        OR: cleanColors.map((c) => ({
          color: { equals: c, mode: "insensitive" },
        })),
      });
    }

    const cleanSizes = sizes.map((s) => s.trim()).filter(Boolean);
    if (cleanSizes.length > 0) {
      andConditions.push({
        OR: cleanSizes.map((s) => ({
          size: { equals: s, mode: "insensitive" },
        })),
      });
    }

    if (recentDays !== undefined && Number.isFinite(recentDays) && recentDays > 0) {
      const clampedDays = Math.min(365, Math.floor(recentDays));
      const cutoffDate = new Date(Date.now() - clampedDays * 24 * 60 * 60 * 1000);
      andConditions.push({
        createdAt: { gte: cutoffDate },
      });
    }

    if (search && search.trim().length > 0) {
      const s = search.trim();
      andConditions.push({
        OR: [
          { name: { contains: s, mode: "insensitive" } },
          { color: { contains: s, mode: "insensitive" } },
          { size: { contains: s, mode: "insensitive" } },
          { product: { is: { name: { contains: s, mode: "insensitive" } } } },
          { product: { is: { description: { contains: s, mode: "insensitive" } } } },
          { product: { is: { category: { is: { name: { contains: s, mode: "insensitive" } } } } } },
        ],
      });
    }

    const whereClause: Prisma.VariantWhereInput = {
      isActive: true,
      inventories: {
        some: { stock: { gt: 0 } },
      },
      product: { is: productFilter },
      ...(andConditions.length > 0 ? { AND: andConditions } : {}),
    };

    const skip = (safePage - 1) * safeLimit;

    const variants = await prisma.variant.findMany({
      where: whereClause,
      orderBy: buildOrderBy(sort),
      skip,
      take: safeLimit,
      select: {
        variantId: true,
        productId: true,
        name: true,
        sku: true,
        color: true,
        size: true,
        price: true,
        popularity: true,
        inventories: {
          select: { stock: true },
        },
        images: {
          orderBy: [{ isPrimary: "desc" }, { imageId: "asc" }],
          select: {
            imageId: true,
            content: true,
            isPrimary: true,
          },
          take: 2,
        },
        product: {
          select: {
            productId: true,
            name: true,
            description: true,
            gender: true,
            category: {
              select: {
                categoryId: true,
                name: true,
              },
            },
          },
        },
      },
    });

    const needsCount = safePage > 1 || variants.length === safeLimit;
    const [total, facets] = await Promise.all([
      needsCount ? prisma.variant.count({ where: whereClause }) : Promise.resolve(variants.length),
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
    const profile = await this.requireActiveStorefront(slug);

    const variant = await prisma.variant.findFirst({
      where: {
        variantId,
        isActive: true,
        product: {
          tenantId: profile.tenantId,
          isPublic: true,
        },
      },
      select: {
        variantId: true,
        name: true,
        sku: true,
        color: true,
        size: true,
        price: true,
        inventories: {
          select: { stock: true },
        },
        images: {
          orderBy: [{ isPrimary: "desc" }, { imageId: "asc" }],
          select: {
            imageId: true,
            content: true,
            isPrimary: true,
          },
        },
        product: {
          select: {
            productId: true,
            name: true,
            description: true,
            gender: true,
            category: {
              select: {
                categoryId: true,
                name: true,
              },
            },
            variants: {
              where: { isActive: true },
              orderBy: [{ popularity: "desc" }, { createdAt: "asc" }],
              select: {
                variantId: true,
                name: true,
                sku: true,
                color: true,
                size: true,
                price: true,
                inventories: {
                  select: { stock: true },
                },
                images: {
                  orderBy: [{ isPrimary: "desc" }, { imageId: "asc" }],
                  select: {
                    imageId: true,
                    content: true,
                    isPrimary: true,
                  },
                },
              },
            },
          },
        },
      },
    });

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
  },
};

export default storefrontService;
