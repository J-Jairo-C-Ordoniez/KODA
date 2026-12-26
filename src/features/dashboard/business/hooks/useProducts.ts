import { useCallback, useReducer } from 'react';
import { useSession } from 'next-auth/react';
import { useProductsStore } from '@/store/useProductsStore';
import {
  ApiClientError,
  Variant,
  Product,
  Category,
  fetchCategoriesApi,
  fetchVariantsPageApi,
  saveVariantApi,
  deleteVariantApi,
  updateVariantStockApi,
  saveProductApi,
  deleteProductApi,
  saveCategoryApi,
  deleteCategoryApi,
} from '@/features/dashboard/business/api/products.api';

export const VARIANTS_PAGE_SIZE = 12;

export interface MutationResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
  details?: Record<string, string[]>;
}

type State = {
  isSaving: boolean;
};

type Action =
  | { type: 'MUTATION_START' }
  | { type: 'MUTATION_END' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'MUTATION_START':
      return { ...state, isSaving: true };
    case 'MUTATION_END':
      return { ...state, isSaving: false };
    default:
      return state;
  }
}

export default function useProducts() {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;

  const {
    setCategories,
    setVariantsLoading,
    setLoadingMore,
    setVariantsPage,
    setError,
    updateVariantStockLocal,
    removeVariantLocal,
    upsertCategoryLocal,
    removeCategoryLocal,
    upsertProductLocal,
    removeProductLocal,
  } = useProductsStore();

  const [state, dispatch] = useReducer(reducer, { isSaving: false });

  const loadVariants = useCallback(
    async (productId: string | null = null) => {
      if (!tenantId) return;
      setVariantsLoading(true);
      try {
        const res = await fetchVariantsPageApi(tenantId, {
          page: 1,
          limit: VARIANTS_PAGE_SIZE,
          productId: productId || undefined,
        });
        setVariantsPage({ ...res, append: false });
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'No se pudieron cargar las variantes.');
      }
    },
    [tenantId, setVariantsLoading, setVariantsPage, setError]
  );

  const loadMoreVariants = useCallback(
    async (productId: string | null = null) => {
      if (!tenantId) return;
      const store = useProductsStore.getState();
      if (store.isLoadingMore || store.isLoadingVariants || !store.variantsHasMore) return;

      const nextPage = store.variantsPage + 1;
      setLoadingMore(true);
      try {
        const res = await fetchVariantsPageApi(tenantId, {
          page: nextPage,
          limit: VARIANTS_PAGE_SIZE,
          productId: productId || undefined,
        });
        setVariantsPage({ ...res, append: true });
      } catch (err: unknown) {
        setLoadingMore(false);
        setError(err instanceof Error ? err.message : 'No se pudieron cargar más variantes.');
      }
    },
    [tenantId, setLoadingMore, setVariantsPage, setError]
  );

  const refreshCategories = useCallback(async () => {
    if (!tenantId) return;
    try {
      const categories = await fetchCategoriesApi(tenantId);
      setCategories(categories);
    } catch {
      // Silenced to preserve UI after mutation
    }
  }, [tenantId, setCategories]);

  const executeMutation = useCallback(
    async <T,>(
      mutationFn: () => Promise<T>,
      errorMessage: string
    ): Promise<MutationResult<T>> => {
      if (!tenantId) {
        return { success: false, error: 'Sesión no disponible. Inicia sesión de nuevo.' };
      }

      dispatch({ type: 'MUTATION_START' });
      try {
        const data = await mutationFn();
        return { success: true, data };
      } catch (err: unknown) {
        if (err instanceof ApiClientError) {
          return {
            success: false,
            error: err.message || errorMessage,
            code: err.code,
            details: err.details,
          };
        }
        return {
          success: false,
          error: err instanceof Error ? err.message : errorMessage,
        };
      } finally {
        dispatch({ type: 'MUTATION_END' });
      }
    },
    [tenantId]
  );

  const saveVariant = useCallback(
    async (
      data: Partial<Variant>,
      editingVariant: Variant | null = null,
      productId: string | null = null
    ) => {
      if (!editingVariant && productId) (data as any).productId = productId;
      const res = await executeMutation(
        () => saveVariantApi(tenantId!, data as any, editingVariant?.variantId),
        'Error al guardar la variante'
      );
      if (res.success) {
        await loadVariants(useProductsStore.getState().selectedProductId);
      }
      return res;
    },
    [tenantId, executeMutation, loadVariants]
  );

  const updateVariantStock = useCallback(
    async (variantId: string, stock: number) => {
      const res = await executeMutation(
        () => updateVariantStockApi(tenantId!, variantId, stock),
        'Error al actualizar stock'
      );
      if (res.success) {
        updateVariantStockLocal(variantId, stock);
      }
      return res;
    },
    [tenantId, executeMutation, updateVariantStockLocal]
  );

  const deleteVariant = useCallback(
    async (variantId: string) => {
      const res = await executeMutation(
        () => deleteVariantApi(tenantId!, variantId),
        'Error al eliminar la variante'
      );
      if (res.success) {
        removeVariantLocal(variantId);
      }
      return res;
    },
    [tenantId, executeMutation, removeVariantLocal]
  );

  const saveProduct = useCallback(
    async (data: Partial<Product>, editingProduct: Product | null = null) => {
      const res = await executeMutation(
        () => saveProductApi(tenantId!, data as any, editingProduct?.productId),
        'Error al guardar el producto'
      );
      if (res.success && res.data) {
        upsertProductLocal(res.data);
        void refreshCategories();
      }
      return res;
    },
    [tenantId, executeMutation, upsertProductLocal, refreshCategories]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      const res = await executeMutation(
        () => deleteProductApi(tenantId!, productId),
        'Error al eliminar el producto'
      );
      if (res.success) {
        removeProductLocal(productId);
        void refreshCategories();
      }
      return res;
    },
    [tenantId, executeMutation, removeProductLocal, refreshCategories]
  );

  const saveCategory = useCallback(
    async (
      data: { name: string; description?: string; icon?: string },
      editingCategory: Category | null = null
    ) => {
      const res = await executeMutation(
        () => saveCategoryApi(tenantId!, data, editingCategory?.categoryId),
        'Error al guardar la categoría'
      );
      if (res.success && res.data) {
        upsertCategoryLocal(res.data);
      }
      return res;
    },
    [tenantId, executeMutation, upsertCategoryLocal]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      const res = await executeMutation(
        () => deleteCategoryApi(tenantId!, categoryId),
        'Error al eliminar la categoría'
      );
      if (res.success) {
        removeCategoryLocal(categoryId);
      }
      return res;
    },
    [tenantId, executeMutation, removeCategoryLocal]
  );

  return {
    isSaving: state.isSaving,
    loadVariants,
    loadMoreVariants,
    saveVariant,
    updateVariantStock,
    deleteVariant,
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
  };
}
