import variantRepository from '../repositories/variant.repository';
import productRepository from '../repositories/product.repository';
import { ConflictError, ForbiddenError, NotFoundError } from '@/backend/utils/appError';
import { CreateVariantDTO, UpdateVariantDTO } from '../types';

function validateStock(stock: unknown) {
  if (stock === undefined) return;
  if (typeof stock !== 'number' || !Number.isInteger(stock) || stock < 0) {
    throw new Error('El stock debe ser un número entero mayor o igual a cero');
  }
}

const variantService = {
  async getAllVariants(tenantId: string, includeCost = true) {
    return variantRepository.getAll(tenantId, includeCost);
  },

  async getPaginatedVariants(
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
    return variantRepository.getPaginated(tenantId, options);
  },

  async getVariantById(tenantId: string, id: string, includeCost = true) {
    const variant = await variantRepository.getById(id, includeCost);
    if (!variant) throw new NotFoundError('Variante no encontrada');

    if (variant.product.tenantId !== tenantId) {
      throw new ForbiddenError('No tienes permiso para acceder a esta variante');
    }

    return variant;
  },

  async createVariant(tenantId: string, data: CreateVariantDTO & { image?: string }) {
    if (!data.productId || !data.name?.trim() || !data.sku?.trim() || data.price === undefined) {
      throw new Error('ID de producto, nombre, SKU y precio son requeridos');
    }
    validateStock(data.stock);

    const product = await productRepository.getById(tenantId, data.productId);
    if (!product) {
      throw new NotFoundError('Producto no encontrado o no autorizado');
    }

    const existingSku = await variantRepository.findBySku(data.sku.trim());
    if (existingSku) {
      throw new ConflictError(
        `El SKU "${data.sku.trim()}" ya está en uso. Usa un código diferente.`
      );
    }

    return variantRepository.create(data);
  },

  async updateVariant(
    tenantId: string,
    id: string,
    data: UpdateVariantDTO & {
      image?: string;
      stockReason?: 'restock' | 'adjustment' | 'return';
      stockNote?: string;
    },
    userId?: string | null
  ) {
    await this.getVariantById(tenantId, id);
    validateStock(data.stock);

    if (data.sku !== undefined) {
      const existingSku = await variantRepository.findBySku(data.sku.trim());
      if (existingSku && existingSku.variantId !== id) {
        throw new ConflictError(
          `El SKU "${data.sku.trim()}" ya está en uso. Usa un código diferente.`
        );
      }
    }

    return variantRepository.update(id, { ...data, tenantId, userId });
  },

  async deleteVariant(tenantId: string, id: string) {
    await this.getVariantById(tenantId, id);

    const salesCount = await variantRepository.countSaleItems(id);
    if (salesCount > 0) {
      throw new ConflictError(
        'No puedes eliminar esta variante porque tiene ventas históricas asociadas. Puedes pausarla en su lugar.'
      );
    }

    return variantRepository.delete(id);
  },

  async incrementPopularity(id: string, amount: number) {
    return variantRepository.incrementPopularity(id, amount);
  },

  async getTotalStock(tenantId?: string) {
    return variantRepository.getTotalStock(tenantId);
  },
};

export default variantService;
