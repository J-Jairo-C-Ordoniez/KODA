import { useCallback, useEffect, useReducer } from 'react';
import { useSession } from 'next-auth/react';
import { useProductsStore } from '@/store/useProductsStore';
import {
  ApiClientError,
  Category,
  Product,
  fetchCategoriesApi,
  fetchProductsByCategoryApi,
  saveCategoryApi,
  deleteCategoryApi,
  saveProductApi,
  deleteProductApi,
} from '@/features/dashboard/business/api/products.api';

type State = {
  isSaving: boolean;
  isDeleting: boolean;
};

type Action =
  | { type: 'SAVE_START' }
  | { type: 'SAVE_END' }
  | { type: 'DELETE_START' }
  | { type: 'DELETE_END' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SAVE_START':
      return { ...state, isSaving: true };
    case 'SAVE_END':
      return { ...state, isSaving: false };
    case 'DELETE_START':
      return { ...state, isDeleting: true };
    case 'DELETE_END':
      return { ...state, isDeleting: false };
    default:
      return state;
  }
}

const initialState: State = {
  isSaving: false,
  isDeleting: false,
};

export default function useProductSidebarCatalog() {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;

  const {
    setLoading,
    setError,
    setCategories,
    setCategoryLoading,
    setProductsForCategory,
    upsertCategoryLocal,
    removeCategoryLocal,
    upsertProductLocal,
    removeProductLocal,
    setActiveView,
    setSelectedProduct,
  } = useProductsStore();

  const [state, dispatch] = useReducer(reducer, initialState);

  const refreshCategories = useCallback(async () => {
    if (!tenantId) return;

    setLoading(true);
    try {
      const categories = await fetchCategoriesApi(tenantId);
      setCategories(categories);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar las categorías');
    }
  }, [tenantId, setLoading, setCategories, setError]);

  const loadCategoryProducts = useCallback(
    async (categoryId: string, force = false) => {
      if (!tenantId) return;
      const current = useProductsStore.getState();
      if (!force && current.productsByCategory[categoryId]) return;

      setCategoryLoading(categoryId, true);
      try {
        const products = await fetchProductsByCategoryApi(tenantId, categoryId);
        setProductsForCategory(categoryId, products);
      } catch (err: unknown) {
        setCategoryLoading(categoryId, false);
        setError(
          err instanceof Error
            ? err.message
            : 'No se pudieron cargar los productos de esta categoría.'
        );
      }
    },
    [tenantId, setCategoryLoading, setProductsForCategory, setError]
  );

  useEffect(() => {
    void refreshCategories();
  }, [refreshCategories]);

  const executeMutation = useCallback(
    async <T,>(
      mutationFn: () => Promise<T>,
      kind: 'SAVE' | 'DELETE',
      errorMessage: string
    ) => {
      if (!tenantId) return { success: false, error: 'Sesión no disponible. Inicia sesión de nuevo.' };

      dispatch({ type: kind === 'SAVE' ? 'SAVE_START' : 'DELETE_START' });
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
        dispatch({ type: kind === 'SAVE' ? 'SAVE_END' : 'DELETE_END' });
      }
    },
    [tenantId]
  );

  const saveCategory = useCallback(
    async (
      data: { name: string; description?: string; icon?: string },
      editingCategory: Category | null = null
    ) => {
      const res = await executeMutation(
        () => saveCategoryApi(tenantId!, data, editingCategory?.categoryId),
        'SAVE',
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
        'DELETE',
        'Error al eliminar la categoría'
      );
      if (res.success) {
        removeCategoryLocal(categoryId);
      }
      return res;
    },
    [tenantId, executeMutation, removeCategoryLocal]
  );

  const saveProduct = useCallback(
    async (data: Partial<Product>, editingProduct: Product | null = null) => {
      const res = await executeMutation(
        () => saveProductApi(tenantId!, data as any, editingProduct?.productId),
        'SAVE',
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
        'DELETE',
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

  return {
    isSaving: state.isSaving,
    isDeleting: state.isDeleting,
    refresh: refreshCategories,
    loadCategoryProducts,
    setSelectedProduct,
    setActiveView,
    saveCategory,
    deleteCategory,
    saveProduct,
    deleteProduct,
  };
}
