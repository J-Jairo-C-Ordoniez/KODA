import prisma from '@/infrastructure/db/client';
import { CreateVariantDTO, UpdateVariantDTO } from '../types';
import { Prisma } from '@prisma/client';

const variantRepository = {
  async getAll(tenantId?: string, includeCost = true) {
    return prisma.variant.findMany({
      where: tenantId ? { product: { tenantId } } : {},
      select: {
        variantId: true,
        productId: true,
        name: true,
        sku: true,
        color: true,
        size: true,
        price: true,
        ...(includeCost ? { cost: true } : {}),
        popularity: true,
        isActive: true,
        product: {
          select: { productId: true, name: true, tenantId: true, categoryId: true, isPublic: true }
        },
        images: {
          select: { imageId: true, content: true, isPrimary: true }
        },
        inventories: {
          select: { inventoryId: true, stock: true }
        }
      }
    });
  },

  async getPaginated(
    tenantId: string,
    options: {
      page: number;
      limit: number;
      productId?: string;
      categoryId?: string;
      search?: string;
      activeOnly?: boolean;
      includeCost?: boolean;
    }
  ) {
    const includeCost = options.includeCost ?? true;
    const search = options.search?.trim();
    const productWhere: Prisma.ProductWhereInput = {
      tenantId,
      ...(options.categoryId ? { categoryId: options.categoryId } : {}),
    };

    const where: Prisma.VariantWhereInput = {
      product: productWhere,
      ...(options.productId ? { productId: options.productId } : {}),
      ...(options.activeOnly ? { isActive: true } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { sku: { contains: search, mode: 'insensitive' } },
              { color: { contains: search, mode: 'insensitive' } },
              { size: { contains: search, mode: 'insensitive' } },
              { product: { name: { contains: search, mode: 'insensitive' } } },
              { product: { category: { name: { contains: search, mode: 'insensitive' } } } },
            ],
          }
        : {}),
    };
    const skip = (options.page - 1) * options.limit;

    const [items, total] = await Promise.all([
      prisma.variant.findMany({
        where,
        orderBy: [{ popularity: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: options.limit,
        select: {
          variantId: true,
          productId: true,
          name: true,
          sku: true,
          color: true,
          size: true,
          price: true,
          ...(includeCost ? { cost: true } : {}),
          popularity: true,
          isActive: true,
          product: {
            select: { productId: true, name: true, tenantId: true, categoryId: true, isPublic: true }
          },
          images: {
            select: { imageId: true, content: true, isPrimary: true }
          },
          inventories: {
            select: { inventoryId: true, stock: true }
          }
        }
      }),
      prisma.variant.count({ where }),
    ]);

    return {
      items,
      total,
      page: options.page,
      limit: options.limit,
      hasMore: skip + items.length < total,
    };
  },

  async getById(variantId: string, includeCost = true) {
    return prisma.variant.findUnique({
      where: { variantId },
      select: {
        variantId: true,
        productId: true,
        name: true,
        sku: true,
        color: true,
        size: true,
        price: true,
        ...(includeCost ? { cost: true } : {}),
        popularity: true,
        isActive: true,
        product: {
          select: { productId: true, name: true, tenantId: true }
        },
        images: {
          select: { imageId: true, content: true, isPrimary: true }
        },
        inventories: {
          select: { inventoryId: true, stock: true }
        }
      }
    });
  },

  async create(data: CreateVariantDTO & { image?: string }) {
    return prisma.$transaction(async (tx) => {
      const variant = await tx.variant.create({
        data: {
          productId: data.productId,
          name: data.name,
          sku: data.sku,
          color: data.color,
          size: data.size,
          price: Number(data.price),
          cost: Number(data.cost || 0),
          isActive: data.isActive ?? true
        }
      });

      if (data.image) {
        await tx.image.create({
          data: {
            variantId: variant.variantId,
            content: data.image,
            isPrimary: true
          }
        });
      }

      await tx.inventory.create({
        data: {
          variantId: variant.variantId,
          stock: Number(data.stock || 0)
        }
      });

      return variant;
    });
  },

  async update(
    variantId: string,
    data: UpdateVariantDTO & {
      image?: string;
      tenantId?: string;
      userId?: string | null;
      stockReason?: 'restock' | 'adjustment' | 'return';
      stockNote?: string;
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const updateData: Prisma.VariantUpdateInput = {};
      if (data.name !== undefined) updateData.name = data.name;
      if (data.sku !== undefined) updateData.sku = data.sku;
      if (data.color !== undefined) updateData.color = data.color;
      if (data.size !== undefined) updateData.size = data.size;
      if (data.price !== undefined) updateData.price = Number(data.price);
      if (data.cost !== undefined) updateData.cost = Number(data.cost || 0);
      if (data.isActive !== undefined) updateData.isActive = data.isActive;

      const variant = await tx.variant.update({
        where: { variantId },
        data: updateData
      });

      if (data.image) {
        const existingImage = await tx.image.findFirst({
          where: { variantId, isPrimary: true }
        });

        if (existingImage) {
          await tx.image.update({
            where: { imageId: existingImage.imageId },
            data: { content: data.image }
          });
        } else {
          await tx.image.create({
            data: {
              variantId,
              content: data.image,
              isPrimary: true
            }
          });
        }
      }

      if (data.stock !== undefined) {
        const rawStock = Number(data.stock);
        if (!Number.isFinite(rawStock) || rawStock < 0) {
          throw new Error('El stock debe ser un número válido mayor o igual a 0');
        }
        const stockVal = Math.floor(rawStock);

        const existingInventories = await tx.inventory.findMany({
          where: { variantId },
          orderBy: { createdAt: 'asc' },
          select: { inventoryId: true, stock: true },
        });

        const stockBefore = existingInventories.reduce((sum, inv) => sum + inv.stock, 0);

        if (existingInventories.length === 0) {
          await tx.inventory.create({
            data: {
              variantId,
              stock: stockVal,
            },
          });
        } else {
          const [primary, ...extras] = existingInventories;
          await tx.inventory.update({
            where: { inventoryId: primary.inventoryId },
            data: { stock: stockVal },
          });

          if (extras.length > 0) {
            await tx.inventory.updateMany({
              where: {
                inventoryId: { in: extras.map((inv) => inv.inventoryId) },
              },
              data: { stock: 0 },
            });
          }
        }

        const quantityDelta = stockVal - stockBefore;
        if (quantityDelta !== 0 && data.tenantId) {
          const movementType =
            data.stockReason ?? (quantityDelta > 0 ? 'restock' : 'adjustment');
          await tx.inventoryMovement.create({
            data: {
              tenantId: data.tenantId,
              variantId,
              userId: data.userId ?? null,
              type: movementType,
              quantityDelta,
              stockBefore,
              stockAfter: stockVal,
              note: data.stockNote?.trim() || null,
            },
          });
        }
      }

      return variant;
    });
  },

  async findBySku(sku: string) {
    return prisma.variant.findUnique({
      where: { sku },
      select: { variantId: true, product: { select: { tenantId: true } } },
    });
  },

  async countSaleItems(variantId: string) {
    return prisma.saleItem.count({
      where: { variantId },
    });
  },

  async delete(variantId: string) {
    return prisma.$transaction(async (tx) => {
      await tx.inventoryMovement.deleteMany({ where: { variantId } });
      await tx.inventory.deleteMany({ where: { variantId } });
      await tx.image.deleteMany({ where: { variantId } });
      return tx.variant.delete({ where: { variantId } });
    });
  },

  async incrementPopularity(variantId: string, amount = 1) {
    return prisma.variant.update({
      where: { variantId },
      data: {
        popularity: {
          increment: amount
        }
      }
    });
  },

  async getTotalStock(tenantId?: string) {
    const result = await prisma.inventory.aggregate({
      _sum: { stock: true },
      where: tenantId ? {
        variant: {
          product: { tenantId }
        }
      } : {}
    });
    return result._sum.stock || 0;
  },
};

export default variantRepository;
