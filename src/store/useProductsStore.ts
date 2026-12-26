import { create } from 'zustand';
import { Category, Product, Variant } from '@/features/dashboard/business/api/products.api';

export type ActiveView =
  | 'grid'
  | 'create-product'
  | 'edit-product'
  | 'create-category'
  | 'edit-category'
  | 'create-variant'
  | 'edit-variant';

interface CatalogState {
  categories: Category[];
  products: Product[];
  productsByCategory: Record<string, Product[]>;
  loadingCategories: Record<string, boolean>;

  variants: Variant[];
  variantsPage: number;
  variantsHasMore: boolean;
  variantsTotal: number;
  isLoadingVariants: boolean;
  isLoadingMore: boolean;

  isLoading: boolean;
  error: string | null;

  selectedProductId: string | null;
  editingItem: any | null;
  activeView: ActiveView;

  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setCategories: (categories: Category[]) => void;
  setCategoryLoading: (categoryId: string, loading: boolean) => void;
  setProductsForCategory: (categoryId: string, products: Product[]) => void;
  setCatalogData: (categories: Category[], products: Product[]) => void;

  setVariantsLoading: (loading: boolean) => void;
  setLoadingMore: (loading: boolean) => void;
  setVariantsPage: (payload: { items: Variant[]; page: number; hasMore: boolean; total: number; append?: boolean }) => void;
  updateVariantStockLocal: (variantId: string, stock: number) => void;
  removeVariantLocal: (variantId: string) => void;
  upsertCategoryLocal: (category: Category) => void;
  removeCategoryLocal: (categoryId: string) => void;
  upsertProductLocal: (product: Product) => void;
  removeProductLocal: (productId: string) => void;

  setSelectedProduct: (productId: string | null) => void;
  setActiveView: (view: ActiveView, editingItem?: any) => void;
}

function mergeProducts(existing: Product[], incoming: Product[]): Product[] {
  const map = new Map(existing.map((p) => [p.productId, p]));
  for (const prod of incoming) {
    map.set(prod.productId, prod);
  }
  return [...map.values()];
}

export const useProductsStore = create<CatalogState>((set) => ({
  categories: [],
  products: [],
  productsByCategory: {},
  loadingCategories: {},

  variants: [],
  variantsPage: 1,
  variantsHasMore: false,
  variantsTotal: 0,
  isLoadingVariants: true,
  isLoadingMore: false,

  isLoading: true,
  error: null,

  selectedProductId: null,
  editingItem: null,
  activeView: 'grid',

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error, isLoading: false, isLoadingVariants: false, isLoadingMore: false }),

  setCategories: (categories) =>
    set({ categories, isLoading: false, error: null }),

  setCategoryLoading: (categoryId, loading) =>
    set((state) => ({
      loadingCategories: { ...state.loadingCategories, [categoryId]: loading },
    })),

  setProductsForCategory: (categoryId, products) =>
    set((state) => ({
      productsByCategory: { ...state.productsByCategory, [categoryId]: products },
      products: mergeProducts(state.products, products),
      loadingCategories: { ...state.loadingCategories, [categoryId]: false },
    })),

  setCatalogData: (categories, products) =>
    set({ categories, products, isLoading: false, error: null }),

  setVariantsLoading: (isLoadingVariants) => set({ isLoadingVariants }),

  setLoadingMore: (isLoadingMore) => set({ isLoadingMore }),

  setVariantsPage: ({ items, page, hasMore, total, append = false }) =>
    set((state) => {
      if (!append) {
        return {
          variants: items,
          variantsPage: page,
          variantsHasMore: hasMore,
          variantsTotal: total,
          isLoadingVariants: false,
          isLoadingMore: false,
          error: null,
        };
      }
      const existingIds = new Set(state.variants.map((v) => v.variantId));
      const uniqueNew = items.filter((v) => !existingIds.has(v.variantId));
      return {
        variants: [...state.variants, ...uniqueNew],
        variantsPage: page,
        variantsHasMore: hasMore,
        variantsTotal: total,
        isLoadingVariants: false,
        isLoadingMore: false,
        error: null,
      };
    }),

  updateVariantStockLocal: (variantId, stock) =>
    set((state) => ({
      variants: state.variants.map((v) =>
        v.variantId === variantId
          ? { ...v, stock, inventories: [{ stock }] }
          : v
      ),
    })),

  removeVariantLocal: (variantId) =>
    set((state) => ({
      variants: state.variants.filter((v) => v.variantId !== variantId),
      variantsTotal: Math.max(0, state.variantsTotal - 1),
    })),

  upsertCategoryLocal: (category) =>
    set((state) => {
      const exists = state.categories.some((c) => c.categoryId === category.categoryId);
      const categories = exists
        ? state.categories.map((c) =>
            c.categoryId === category.categoryId ? { ...c, ...category } : c
          )
        : [category, ...state.categories];
      return { categories };
    }),

  removeCategoryLocal: (categoryId) =>
    set((state) => {
      const nextByCat = { ...state.productsByCategory };
      delete nextByCat[categoryId];
      return {
        categories: state.categories.filter((c) => c.categoryId !== categoryId),
        productsByCategory: nextByCat,
      };
    }),

  upsertProductLocal: (product) =>
    set((state) => {
      const catId = product.categoryId;
      const existingCatProducts = state.productsByCategory[catId];
      const nextByCat = { ...state.productsByCategory };

      // Remove from previous category if categoryId changed
      for (const key of Object.keys(nextByCat)) {
        if (key !== catId && nextByCat[key]?.some((p) => p.productId === product.productId)) {
          nextByCat[key] = nextByCat[key].filter((p) => p.productId !== product.productId);
        }
      }

      if (existingCatProducts) {
        const existsInCat = existingCatProducts.some((p) => p.productId === product.productId);
        nextByCat[catId] = existsInCat
          ? existingCatProducts.map((p) =>
              p.productId === product.productId ? { ...p, ...product } : p
            )
          : [product, ...existingCatProducts];
      }

      const existsInAll = state.products.some((p) => p.productId === product.productId);
      const products = existsInAll
        ? state.products.map((p) => (p.productId === product.productId ? { ...p, ...product } : p))
        : [product, ...state.products];

      return { productsByCategory: nextByCat, products };
    }),

  removeProductLocal: (productId) =>
    set((state) => {
      const nextByCat: Record<string, Product[]> = {};
      for (const [catId, list] of Object.entries(state.productsByCategory)) {
        nextByCat[catId] = list.filter((p) => p.productId !== productId);
      }
      return {
        productsByCategory: nextByCat,
        products: state.products.filter((p) => p.productId !== productId),
        variants: state.variants.filter((v) => v.productId !== productId),
        selectedProductId:
          state.selectedProductId === productId ? null : state.selectedProductId,
      };
    }),

  setSelectedProduct: (productId) =>
    set({ selectedProductId: productId, activeView: 'grid', editingItem: null }),

  setActiveView: (view, editingItem = null) =>
    set({ activeView: view, editingItem }),
}));
