import productRepository from '../repositories/product.repository';
import categoryRepository from '../repositories/category.repository';
import { ConflictError, NotFoundError } from '@/backend/utils/appError';
import { CreateProductDTO, UpdateProductDTO } from '../types';

const productService = {
  async getAllProducts(tenantId: string, includeCost = true, categoryId?: string) {
    return productRepository.getAll(tenantId, includeCost, categoryId);
  },

  async getProductById(tenantId: string, id: string, includeCost = true) {
    const product = await productRepository.getById(tenantId, id, includeCost);
    if (!product) throw new NotFoundError('Producto no encontrado');
    return product;
  },

  async createProduct(tenantId: string, data: CreateProductDTO) {
    if (!data.name?.trim() || !data.categoryId || !data.gender) {
      throw new Error('Nombre, categoría y género son requeridos');
    }

    const category = await categoryRepository.getById(tenantId, data.categoryId);
    if (!category) {
      throw new NotFoundError('Categoría no encontrada o no pertenece a este comercio');
    }

    return productRepository.create(tenantId, data);
  },

  async updateProduct(tenantId: string, id: string, data: UpdateProductDTO) {
    await this.getProductById(tenantId, id);

    if (data.categoryId !== undefined) {
      const category = await categoryRepository.getById(tenantId, data.categoryId);
      if (!category) {
        throw new NotFoundError('Categoría no encontrada o no pertenece a este comercio');
      }
    }

    return productRepository.update(tenantId, id, data);
  },

  async deleteProduct(tenantId: string, id: string) {
    const product = await this.getProductById(tenantId, id);
    const variantsCount = product.variants?.length ?? 0;
    if (variantsCount > 0) {
      throw new ConflictError(
        `No puedes eliminar este producto porque tiene ${variantsCount} ${variantsCount === 1 ? 'variante asociada' : 'variantes asociadas'}.`
      );
    }
    return productRepository.delete(tenantId, id);
  }
};

export default productService;
