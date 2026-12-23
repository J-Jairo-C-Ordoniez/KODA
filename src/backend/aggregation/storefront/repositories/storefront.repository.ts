import { type Prisma, Gender } from "@prisma/client";
import prisma from "@/infrastructure/db/client";
import type { StoreCatalogFilters, StoreSortOption } from "../types";

function buildOrderBy(
  sort: StoreSortOption = "popular"
): Prisma.VariantOrderByWithRelationInput[] {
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

export type StoreCatalogQueryFilters = Pick<
  StoreCatalogFilters,
  "category" | "gender" | "colors" | "sizes" | "recentDays" | "search"
>;

function buildCatalogWhereClause(
  tenantId: string,
  filters: StoreCatalogQueryFilters = {}
): Prisma.VariantWhereInput {
  const { category, gender, colors = [], sizes = [], recentDays, search } = filters;

  const productFilter: Prisma.ProductWhereInput = {
    tenantId,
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

  return {
    isActive: true,
    inventories: {
      some: { stock: { gt: 0 } },
    },
    product: { is: productFilter },
    ...(andConditions.length > 0 ? { AND: andConditions } : {}),
  };
}

const storefrontRepository = {
  findProfileBySlug(cleanSlug: string) {
    return prisma.tenant.findUnique({
      where: { slug: cleanSlug },
      select: {
        tenantId: true,
        slug: true,
        businessName: true,
        description: true,
        type: true,
        whatsApp: true,
        status: true,
        createdAt: true,
        aboutUs: {
          select: {
            logo: true,
            socialLinks: true,
          },
          take: 1,
        },
      },
    });
  },

  async findAboutSummaryByTenant(tenantId: string) {
    const publicAvailableVariantFilter: Prisma.VariantWhereInput = {
      isActive: true,
      inventories: { some: { stock: { gt: 0 } } },
    };

    const [productCount, categoryCount, featuredBanner, featuredVariants, categories] =
      await Promise.all([
        prisma.product.count({
          where: {
            tenantId,
            isPublic: true,
            variants: { some: publicAvailableVariantFilter },
          },
        }),
        prisma.category.count({
          where: {
            tenantId,
            products: {
              some: {
                isPublic: true,
                variants: { some: publicAvailableVariantFilter },
              },
            },
          },
        }),
        prisma.storeHeroSlide.findFirst({
          where: {
            tenantId,
            isActive: true,
            kind: "image",
            imageUrl: { not: null },
          },
          orderBy: [{ order: "asc" }, { createdAt: "asc" }],
          select: {
            imageUrl: true,
            imageAlt: true,
            label: true,
          },
        }),
        prisma.variant.findMany({
          where: {
            ...publicAvailableVariantFilter,
            product: { is: { tenantId, isPublic: true } },
            images: { some: {} },
          },
          orderBy: [{ popularity: "desc" }, { createdAt: "desc" }],
          take: 4,
          select: {
            variantId: true,
            name: true,
            product: {
              select: {
                name: true,
              },
            },
            images: {
              orderBy: [{ isPrimary: "desc" }, { imageId: "asc" }],
              take: 1,
              select: {
                content: true,
              },
            },
          },
        }),
        prisma.category.findMany({
          where: {
            tenantId,
            products: {
              some: {
                isPublic: true,
                variants: { some: publicAvailableVariantFilter },
              },
            },
          },
          orderBy: { name: "asc" },
          take: 6,
          select: {
            categoryId: true,
            name: true,
            _count: {
              select: {
                products: {
                  where: {
                    isPublic: true,
                    variants: { some: publicAvailableVariantFilter },
                  },
                },
              },
            },
          },
        }),
      ]);

    return {
      productCount,
      categoryCount,
      featuredBanner,
      featuredVariants,
      categories,
    };
  },

  findHeroSlidesByTenant(tenantId: string) {
    return prisma.storeHeroSlide.findMany({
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
  },

  groupCatalogVariantsByColor(params: {
    tenantId: string;
    filters?: StoreCatalogQueryFilters;
  }) {
    return prisma.variant.groupBy({
      where: buildCatalogWhereClause(params.tenantId, params.filters),
      by: ["color"],
      _count: { _all: true },
    });
  },

  groupCatalogVariantsBySize(params: {
    tenantId: string;
    filters?: StoreCatalogQueryFilters;
  }) {
    return prisma.variant.groupBy({
      where: buildCatalogWhereClause(params.tenantId, params.filters),
      by: ["size"],
      _count: { _all: true },
    });
  },

  groupCatalogVariantsByProduct(params: {
    tenantId: string;
    filters?: StoreCatalogQueryFilters;
  }) {
    return prisma.variant.groupBy({
      where: buildCatalogWhereClause(params.tenantId, params.filters),
      by: ["productId"],
      _count: { _all: true },
    });
  },

  findCategoryPreviewsForProducts(tenantId: string, productIds: string[]) {
    if (productIds.length === 0) return Promise.resolve([]);

    return prisma.product.findMany({
      where: {
        tenantId,
        productId: { in: productIds },
      },
      select: {
        productId: true,
        category: {
          select: {
            categoryId: true,
            name: true,
            icon: true,
          },
        },
        variants: {
          where: {
            isActive: true,
            inventories: { some: { stock: { gt: 0 } } },
          },
          orderBy: [{ popularity: "desc" }, { createdAt: "desc" }],
          take: 1,
          select: {
            images: {
              orderBy: [{ isPrimary: "desc" }, { imageId: "asc" }],
              take: 1,
              select: { content: true },
            },
          },
        },
      },
    });
  },

  findCatalogVariants(params: {
    tenantId: string;
    filters?: StoreCatalogQueryFilters;
    sort: StoreSortOption;
    skip: number;
    take: number;
  }) {
    const { tenantId, filters, sort, skip, take } = params;

    return prisma.variant.findMany({
      where: buildCatalogWhereClause(tenantId, filters),
      orderBy: buildOrderBy(sort),
      skip,
      take,
      select: {
        variantId: true,
        productId: true,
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
  },

  countCatalogVariants(params: {
    tenantId: string;
    filters?: StoreCatalogQueryFilters;
  }) {
    return prisma.variant.count({
      where: buildCatalogWhereClause(params.tenantId, params.filters),
    });
  },

  findVariantDetail(tenantId: string, variantId: string) {
    return prisma.variant.findFirst({
      where: {
        variantId,
        isActive: true,
        product: {
          tenantId,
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
  },
};

export default storefrontRepository;
