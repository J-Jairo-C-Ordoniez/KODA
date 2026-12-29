import { ensureOnline } from '@/shared/utils/network';

export type GenderType = 'hombre' | 'mujer' | 'mixto';

export type ApiResponse<T> =
  | { success: true; data: T }
  | {
      success: false;
      error?: string;
      code?: string;
      details?: Record<string, string[]>;
      requestId?: string;
    };

export class ApiClientError extends Error {
  readonly code?: string;
  readonly details?: Record<string, string[]>;
  readonly status?: number;
  readonly requestId?: string;

  constructor(
    message: string,
    options?: {
      code?: string;
      details?: Record<string, string[]>;
      status?: number;
      requestId?: string;
    }
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.code = options?.code;
    this.details = options?.details;
    this.status = options?.status;
    this.requestId = options?.requestId;
  }
}

export interface Category {
  categoryId: string;
  tenantId: string;
  name: string;
  description: string | null;
  icon: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { products: number };
}

export interface Product {
  productId: string;
  tenantId: string;
  categoryId: string;
  category?: Category;
  name: string;
  description: string;
  gender: GenderType;
  isPublic: boolean;
  variants?: Variant[];
  createdAt: string;
  updatedAt: string;
}

export interface Variant {
  variantId: string;
  productId: string;
  name: string;
  sku: string;
  color: string;
  size: string;
  price: number;
  cost: number;
  popularity: number;
  isActive: boolean;
  stock?: number;
  product?: { productId: string; name: string; tenantId?: string; categoryId?: string; isPublic?: boolean };
  images?: Array<{ isPrimary: boolean; content: string }>;
  inventories?: Array<{ inventoryId?: number; stock: number }>;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedVariantsResponse {
  items: Variant[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface CatalogData {
  products: Product[];
  categories: Category[];
}

export interface SaveCategoryDto {
  name: string;
  description?: string;
  icon?: string;
}

export interface SaveProductDto {
  name: string;
  categoryId: string;
  description: string;
  gender: GenderType;
  isPublic?: boolean;
}

export interface SaveVariantDto {
  productId: string;
  name: string;
  sku: string;
  color: string;
  size: string;
  price: number;
  cost: number;
  stock?: number;
  isActive?: boolean;
}

const BASE = (tenantId: string) => `/api/${encodeURIComponent(tenantId)}/catalog`;

async function requestCatalogJson<T>(
  url: string,
  init: RequestInit | undefined,
  messages: {
    network: string;
    parse: string;
    fallback: string;
  }
): Promise<T> {
  ensureOnline();

  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiClientError(messages.network);
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ApiClientError(messages.parse, { status: response.status });
  }

  if (!response.ok || payload.success === false) {
    throw new ApiClientError(
      payload.success === false && payload.error ? payload.error : messages.fallback,
      {
        code: payload.success === false ? payload.code : undefined,
        details: payload.success === false ? payload.details : undefined,
        requestId: payload.success === false ? payload.requestId : undefined,
        status: response.status,
      }
    );
  }

  return payload.data;
}

export async function fetchCategoriesApi(tenantId: string): Promise<Category[]> {
  const categories = await requestCatalogJson<Category[]>(
    `${BASE(tenantId)}/categories`,
    { cache: 'no-store' },
    {
      network: 'No pudimos conectarnos para cargar tus categorías. Intenta de nuevo.',
      parse: 'No pudimos procesar la lista de categorías en este momento.',
      fallback: 'No pudimos cargar tus categorías.',
    }
  );
  return categories ?? [];
}

export async function fetchProductsByCategoryApi(
  tenantId: string,
  categoryId: string
): Promise<Product[]> {
  const products = await requestCatalogJson<Product[]>(
    `${BASE(tenantId)}/products?categoryId=${encodeURIComponent(categoryId)}`,
    { cache: 'no-store' },
    {
      network: 'No pudimos conectarnos para cargar los productos de esta categoría.',
      parse: 'No pudimos procesar los productos de esta categoría.',
      fallback: 'No pudimos cargar los productos de esta categoría.',
    }
  );
  return products ?? [];
}

export async function fetchVariantsPageApi(
  tenantId: string,
  options: {
    page?: number;
    limit?: number;
    productId?: string;
    categoryId?: string;
    search?: string;
    activeOnly?: boolean;
  } = {}
): Promise<PaginatedVariantsResponse> {
  const params = new URLSearchParams();
  params.set('page', String(options.page ?? 1));
  params.set('limit', String(options.limit ?? 12));
  if (options.productId) params.set('productId', options.productId);
  if (options.categoryId) params.set('categoryId', options.categoryId);
  if (options.search) params.set('search', options.search);
  if (options.activeOnly) params.set('activeOnly', 'true');

  return requestCatalogJson<PaginatedVariantsResponse>(
    `${BASE(tenantId)}/variants?${params.toString()}`,
    { cache: 'no-store' },
    {
      network: 'No pudimos conectarnos para cargar tus variantes. Intenta de nuevo.',
      parse: 'No pudimos procesar la lista de variantes en este momento.',
      fallback: 'No pudimos cargar tus variantes.',
    }
  );
}

export async function fetchProductsDataApi(tenantId: string): Promise<CatalogData> {
  const [products, categories] = await Promise.all([
    requestCatalogJson<Product[]>(
      `${BASE(tenantId)}/products`,
      { cache: 'no-store' },
      {
        network: 'No pudimos conectarnos para cargar tus productos. Intenta de nuevo.',
        parse: 'No pudimos procesar la lista de productos en este momento.',
        fallback: 'No pudimos cargar tus productos.',
      }
    ),
    requestCatalogJson<Category[]>(
      `${BASE(tenantId)}/categories`,
      { cache: 'no-store' },
      {
        network: 'No pudimos conectarnos para cargar tus categorías. Intenta de nuevo.',
        parse: 'No pudimos procesar la lista de categorías en este momento.',
        fallback: 'No pudimos cargar tus categorías.',
      }
    ),
  ]);

  return {
    products: products ?? [],
    categories: categories ?? [],
  };
}

export async function saveCategoryApi(
  tenantId: string,
  categoryData: SaveCategoryDto,
  categoryId?: string
): Promise<Category> {
  const url = categoryId
    ? `${BASE(tenantId)}/categories/${encodeURIComponent(categoryId)}`
    : `${BASE(tenantId)}/categories`;
  const method = categoryId ? 'PATCH' : 'POST';

  return requestCatalogJson<Category>(
    url,
    {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(categoryData),
    },
    {
      network: 'No pudimos conectarnos para guardar la categoría. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al guardar la categoría.',
      fallback: 'No se pudo guardar la categoría.',
    }
  );
}

export async function deleteCategoryApi(tenantId: string, categoryId: string): Promise<void> {
  await requestCatalogJson<unknown>(
    `${BASE(tenantId)}/categories/${encodeURIComponent(categoryId)}`,
    { method: 'DELETE' },
    {
      network: 'No pudimos conectarnos para eliminar la categoría. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al eliminar la categoría.',
      fallback: 'No se pudo eliminar la categoría.',
    }
  );
}

export async function saveProductApi(
  tenantId: string,
  productData: SaveProductDto,
  productId?: string
): Promise<Product> {
  const url = productId
    ? `${BASE(tenantId)}/products/${encodeURIComponent(productId)}`
    : `${BASE(tenantId)}/products`;
  const method = productId ? 'PATCH' : 'POST';

  return requestCatalogJson<Product>(
    url,
    {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData),
    },
    {
      network: 'No pudimos conectarnos para guardar el producto. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al guardar el producto.',
      fallback: 'No se pudo guardar el producto.',
    }
  );
}

export async function deleteProductApi(tenantId: string, productId: string): Promise<void> {
  await requestCatalogJson<unknown>(
    `${BASE(tenantId)}/products/${encodeURIComponent(productId)}`,
    { method: 'DELETE' },
    {
      network: 'No pudimos conectarnos para eliminar el producto. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al eliminar el producto.',
      fallback: 'No se pudo eliminar el producto.',
    }
  );
}

export async function saveVariantApi(
  tenantId: string,
  variantData: SaveVariantDto,
  variantId?: string
): Promise<Variant> {
  const url = variantId
    ? `${BASE(tenantId)}/variants/${encodeURIComponent(variantId)}`
    : `${BASE(tenantId)}/variants`;
  const method = variantId ? 'PATCH' : 'POST';

  return requestCatalogJson<Variant>(
    url,
    {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(variantData),
    },
    {
      network: 'No pudimos conectarnos para guardar la variante. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al guardar la variante.',
      fallback: 'No se pudo guardar la variante.',
    }
  );
}

export async function deleteVariantApi(tenantId: string, variantId: string): Promise<void> {
  await requestCatalogJson<unknown>(
    `${BASE(tenantId)}/variants/${encodeURIComponent(variantId)}`,
    { method: 'DELETE' },
    {
      network: 'No pudimos conectarnos para eliminar la variante. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al eliminar la variante.',
      fallback: 'No se pudo eliminar la variante.',
    }
  );
}

export async function uploadVariantImageApi(
  tenantId: string,
  file: File
): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('image', file);

  return requestCatalogJson<{ url: string }>(
    `${BASE(tenantId)}/variants/upload`,
    {
      method: 'POST',
      body: formData,
    },
    {
      network: 'No pudimos conectarnos para subir la imagen. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al subir la imagen.',
      fallback: 'No se pudo subir la imagen.',
    }
  );
}

export async function updateVariantStockApi(
  tenantId: string,
  variantId: string,
  stock: number
): Promise<Variant> {
  return requestCatalogJson<Variant>(
    `${BASE(tenantId)}/variants/${encodeURIComponent(variantId)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock }),
    },
    {
      network: 'No pudimos conectarnos para actualizar el stock. Intenta de nuevo.',
      parse: 'No pudimos procesar la respuesta al actualizar el stock.',
      fallback: 'No se pudo actualizar el stock.',
    }
  );
}
