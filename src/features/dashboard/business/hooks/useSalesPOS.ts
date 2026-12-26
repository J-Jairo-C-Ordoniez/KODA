import { useReducer, useEffect, useCallback, useState, useMemo, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useCartStore } from '@/store/useCartStore';
import { calculateItemDiscount, type SaleDiscountType } from '@/lib/saleDiscount';
import { fetchCustomersApi } from '@/features/dashboard/business/api/dashboard.api';
import {
  fetchCategoriesApi,
  fetchVariantsPageApi,
  type Category,
  type Variant,
} from '@/features/dashboard/business/api/products.api';
import { saveCustomerApi } from '@/features/dashboard/business/api/customers.api';
import {
  SalesApiError,
  createSaleApi,
  type CreateSaleDto,
} from '@/features/dashboard/business/api/sales.api';

const POS_PAGE_SIZE = 12;

export interface HydratedCartItem {
  variantId: string;
  productId: string;
  productName: string;
  variantName: string;
  sku: string;
  color: string;
  size: string;
  price: number;
  finalPrice: number;
  discountAmount: number;
  discountType: SaleDiscountType | null;
  discountValue: number | null;
  stock: number;
  image: string;
  quantity: number;
}

export interface POSVariant extends Variant {
  productId: string;
  productName: string;
  categoryId: string;
  primaryImage: string;
  stock: number;
}

export interface CustomerOption {
  customerId: string;
  name: string;
  phone?: string;
  totalDebt: number;
  isOverdue?: boolean;
  overdueAmount?: number;
}

type State = {
  categories: Category[];
  displayedVariants: POSVariant[];
  knownVariants: Record<string, POSVariant>;
  isLoadingCatalog: boolean;
  isSearching: boolean;
  catalogError: string | null;
  customers: CustomerOption[];
  isLoadingCustomers: boolean;
  customersError: string | null;
  isProcessingSale: boolean;
};

type Action =
  | { type: 'SET_CATEGORIES'; categories: Category[] }
  | { type: 'SET_VARIANTS'; variants: POSVariant[] }
  | { type: 'SET_LOADING_CATALOG'; value: boolean }
  | { type: 'SET_SEARCHING'; value: boolean }
  | { type: 'SET_CATALOG_ERROR'; error: string | null }
  | { type: 'SET_CUSTOMERS'; customers: CustomerOption[] }
  | { type: 'SET_LOADING_CUSTOMERS'; value: boolean }
  | { type: 'SET_CUSTOMERS_ERROR'; error: string | null }
  | { type: 'SET_PROCESSING'; value: boolean }
  | { type: 'DECREMENT_STOCK_LOCAL'; sold: Array<{ variantId: string; quantity: number }> };

function mapToPOSVariant(variant: Variant): POSVariant {
  const stock = Array.isArray(variant.inventories) && variant.inventories.length > 0
    ? variant.inventories.reduce((sum, inv) => sum + Number(inv.stock ?? 0), 0)
    : Number(variant.stock ?? 0);

  return {
    ...variant,
    productId: variant.product?.productId ?? variant.productId,
    productName: variant.product?.name ?? 'Producto',
    categoryId: variant.product?.categoryId ?? '',
    primaryImage:
      variant.images?.find((i) => i.isPrimary)?.content ||
      variant.images?.[0]?.content ||
      '/placeholder-product.png',
    stock,
  };
}

function mergeKnown(
  existing: Record<string, POSVariant>,
  incoming: POSVariant[]
): Record<string, POSVariant> {
  const next = { ...existing };
  for (const v of incoming) {
    next[v.variantId] = v;
  }
  return next;
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_CATEGORIES':
      return { ...state, categories: action.categories };
    case 'SET_VARIANTS':
      return {
        ...state,
        displayedVariants: action.variants,
        knownVariants: mergeKnown(state.knownVariants, action.variants),
        isLoadingCatalog: false,
        isSearching: false,
        catalogError: null,
      };
    case 'SET_LOADING_CATALOG':
      return { ...state, isLoadingCatalog: action.value };
    case 'SET_SEARCHING':
      return { ...state, isSearching: action.value };
    case 'SET_CATALOG_ERROR':
      return {
        ...state,
        catalogError: action.error,
        isLoadingCatalog: false,
        isSearching: false,
      };
    case 'SET_CUSTOMERS':
      return {
        ...state,
        customers: action.customers,
        isLoadingCustomers: false,
        customersError: null,
      };
    case 'SET_LOADING_CUSTOMERS':
      return { ...state, isLoadingCustomers: action.value, customersError: null };
    case 'SET_CUSTOMERS_ERROR':
      return { ...state, isLoadingCustomers: false, customersError: action.error };
    case 'SET_PROCESSING':
      return { ...state, isProcessingSale: action.value };
    case 'DECREMENT_STOCK_LOCAL': {
      const soldMap = new Map(action.sold.map((i) => [i.variantId, i.quantity]));
      const applyDecrement = (v: POSVariant): POSVariant => {
        const qty = soldMap.get(v.variantId);
        if (!qty) return v;
        return { ...v, stock: Math.max(0, v.stock - qty) };
      };
      const nextKnown: Record<string, POSVariant> = {};
      for (const [id, v] of Object.entries(state.knownVariants)) {
        nextKnown[id] = applyDecrement(v);
      }
      return {
        ...state,
        displayedVariants: state.displayedVariants.map(applyDecrement),
        knownVariants: nextKnown,
      };
    }
    default:
      return state;
  }
}

const initialState: State = {
  categories: [],
  displayedVariants: [],
  knownVariants: {},
  isLoadingCatalog: true,
  isSearching: false,
  catalogError: null,
  customers: [],
  isLoadingCustomers: false,
  customersError: null,
  isProcessingSale: false,
};

export default function useSalesPOS() {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;

  const [state, dispatch] = useReducer(reducer, initialState);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const didLoadCategoriesRef = useRef(false);

  const {
    items: cartReferences,
    addItem,
    removeItem,
    updateQuantity,
    updateDiscount,
    clearCart,
  } = useCartStore();

  // ----- Load categories once -----
  useEffect(() => {
    if (!tenantId || didLoadCategoriesRef.current) return;
    didLoadCategoriesRef.current = true;
    fetchCategoriesApi(tenantId)
      .then((categories) => dispatch({ type: 'SET_CATEGORIES', categories }))
      .catch(() => {
        didLoadCategoriesRef.current = false;
      });
  }, [tenantId]);

  // ----- Fetch variants (top 12, category filter, or server search) -----
  useEffect(() => {
    if (!tenantId) return;
    const query = searchQuery.trim();
    const isInitialLoad = !query && !selectedCategoryFilter && state.displayedVariants.length === 0;

    if (isInitialLoad) {
      dispatch({ type: 'SET_LOADING_CATALOG', value: true });
    } else {
      dispatch({ type: 'SET_SEARCHING', value: true });
    }

    const delay = query ? 300 : 0;
    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const res = await fetchVariantsPageApi(tenantId, {
          page: 1,
          limit: POS_PAGE_SIZE,
          categoryId: selectedCategoryFilter || undefined,
          search: query || undefined,
          activeOnly: true,
        });
        if (!cancelled) {
          dispatch({
            type: 'SET_VARIANTS',
            variants: res.items.map(mapToPOSVariant),
          });
        }
      } catch (err: unknown) {
        if (!cancelled) {
          dispatch({
            type: 'SET_CATALOG_ERROR',
            error:
              err instanceof Error
                ? err.message
                : 'No pudimos cargar el catálogo del punto de venta.',
          });
        }
      }
    }, delay);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, searchQuery, selectedCategoryFilter]);

  // ----- Load customers on demand (for fiado) -----
  const loadCustomers = useCallback(async () => {
    if (!tenantId) return;
    dispatch({ type: 'SET_LOADING_CUSTOMERS', value: true });
    try {
      const res = await fetchCustomersApi(tenantId);
      dispatch({ type: 'SET_CUSTOMERS', customers: res });
    } catch (err: unknown) {
      dispatch({
        type: 'SET_CUSTOMERS_ERROR',
        error:
          err instanceof Error
            ? err.message
            : 'No pudimos cargar la lista de clientes.',
      });
    }
  }, [tenantId]);

  // ----- Cart hydration from knownVariants cache (prevents items disappearing on search clear) -----
  const hydratedCartItems = useMemo<HydratedCartItem[]>(() => {
    return cartReferences
      .map((ref) => {
        const v = state.knownVariants[ref.variantId];
        if (!v) return null;
        const price = Number(v.price);
        const { finalPrice, discountAmount } = calculateItemDiscount(
          price,
          ref.discountType,
          ref.discountValue
        );
        return {
          variantId: v.variantId,
          productId: v.productId,
          productName: v.productName,
          variantName: v.name,
          sku: v.sku,
          color: v.color,
          size: v.size,
          price,
          finalPrice,
          discountAmount,
          discountType: ref.discountType ?? null,
          discountValue: ref.discountValue ?? null,
          stock: v.stock,
          image: v.primaryImage,
          quantity: ref.quantity,
        };
      })
      .filter((item): item is HydratedCartItem => item !== null);
  }, [cartReferences, state.knownVariants]);

  const cartTotalItems = useMemo(
    () => hydratedCartItems.reduce((acc, i) => acc + i.quantity, 0),
    [hydratedCartItems]
  );
  const cartSubtotal = useMemo(
    () => hydratedCartItems.reduce((acc, i) => acc + i.price * i.quantity, 0),
    [hydratedCartItems]
  );
  const cartDiscountTotal = useMemo(
    () => hydratedCartItems.reduce((acc, i) => acc + i.discountAmount * i.quantity, 0),
    [hydratedCartItems]
  );
  const cartTotal = useMemo(
    () => hydratedCartItems.reduce((acc, i) => acc + i.finalPrice * i.quantity, 0),
    [hydratedCartItems]
  );

  // ----- Quick create customer inside POS CheckoutModal (RF6.1) -----
  const createCustomerQuick = useCallback(
    async (data: { name: string; phone: string }) => {
      if (!tenantId) {
        return { success: false as const, error: 'Sesión no disponible' };
      }
      try {
        const created = await saveCustomerApi(tenantId, {
          name: data.name.trim(),
          phone: data.phone.trim(),
        });
        const option: CustomerOption = {
          customerId: created.customerId,
          name: created.name,
          phone: created.phone,
          totalDebt: Number(created.totalDebt ?? 0),
          isOverdue: false,
          overdueAmount: 0,
        };
        dispatch({
          type: 'SET_CUSTOMERS',
          customers: [option, ...state.customers],
        });
        return { success: true as const, customer: option };
      } catch (err: unknown) {
        return {
          success: false as const,
          error: err instanceof Error ? err.message : 'No se pudo crear el cliente.',
        };
      }
    },
    [tenantId, state.customers]
  );

  // ----- Cart actions with stock cap (S-12) -----
  const addToCart = useCallback(
    (variantId: string, qty = 1) => {
      const variant = state.knownVariants[variantId];
      const existing = cartReferences.find((item) => item.variantId === variantId);
      const currentQty = existing?.quantity ?? 0;
      if (variant) {
        if (variant.stock <= 0 || currentQty >= variant.stock) return;
        const allowed = Math.min(qty, variant.stock - currentQty);
        if (allowed <= 0) return;
        addItem(variantId, allowed);
        return;
      }
      addItem(variantId, qty);
    },
    [state.knownVariants, cartReferences, addItem]
  );

  const updateCartQuantity = useCallback(
    (variantId: string, quantity: number) => {
      if (quantity <= 0) {
        updateQuantity(variantId, quantity);
        return;
      }
      const variant = state.knownVariants[variantId];
      if (variant) {
        updateQuantity(variantId, Math.min(quantity, variant.stock));
        return;
      }
      updateQuantity(variantId, quantity);
    },
    [state.knownVariants, updateQuantity]
  );

  // ----- Checkout (strict payload: backend computes prices, costs, discounts & totals) -----
  const processCheckout = async (data: {
    paymentMethod: 'cash' | 'transfer' | 'debt';
    customerId?: string | null;
    notes?: string;
  }) => {
    if (hydratedCartItems.length === 0) {
      return { success: false, error: 'El carrito está vacío' };
    }
    if (!tenantId) {
      return { success: false, error: 'Sesión no disponible' };
    }

    dispatch({ type: 'SET_PROCESSING', value: true });

    const payload: CreateSaleDto = {
      items: hydratedCartItems.map((item) => ({
        variantId: item.variantId,
        quantity: item.quantity,
        ...(item.discountType &&
        item.discountValue !== null &&
        item.discountValue !== undefined
          ? { discountType: item.discountType, discountValue: item.discountValue }
          : {}),
      })),
      paymentMethod: data.paymentMethod,
      customerId: data.customerId || undefined,
      notes: data.notes?.trim() || undefined,
    };

    try {
      const res = await createSaleApi(tenantId, payload);
      const sold = hydratedCartItems.map((i) => ({
        variantId: i.variantId,
        quantity: i.quantity,
      }));
      dispatch({ type: 'DECREMENT_STOCK_LOCAL', sold });
      clearCart();
      return { success: true, data: res };
    } catch (err: unknown) {
      if (err instanceof SalesApiError) {
        return {
          success: false,
          error: err.message,
          code: err.code,
          details: err.details,
        };
      }
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Error al procesar la venta',
      };
    } finally {
      dispatch({ type: 'SET_PROCESSING', value: false });
    }
  };

  return {
    // Catalog
    isLoadingCatalog: state.isLoadingCatalog,
    isSearching: state.isSearching,
    catalogError: state.catalogError,
    categories: state.categories,
    displayedVariants: state.displayedVariants,
    searchQuery,
    setSearchQuery,
    selectedCategoryFilter,
    setSelectedCategoryFilter,

    // Cart
    cartItems: hydratedCartItems,
    cartTotalItems,
    cartSubtotal,
    cartDiscountTotal,
    cartTotal,
    addToCart,
    removeFromCart: removeItem,
    updateCartQuantity,
    updateCartDiscount: updateDiscount,
    clearCart,

    // Customers
    customers: state.customers,
    isLoadingCustomers: state.isLoadingCustomers,
    customersError: state.customersError,
    loadCustomers,
    createCustomerQuick,

    // Checkout
    isProcessingSale: state.isProcessingSale,
    processCheckout,
  };
}
