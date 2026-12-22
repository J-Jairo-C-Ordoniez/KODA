import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  storeApi,
  type StoreCatalogFacets,
  type StoreCatalogResponse,
  type StorefrontProfile,
  type StoreGender,
  type StoreProductCardItem,
  type StoreSortOption,
} from "@/features/store/api/store.api";

export interface StoreBagItem {
  variantId: string;
  productId: string;
  name: string;
  sku: string;
  color: string;
  size: string;
  price: number;
  stock: number;
  image: string | null;
  quantity: number;
}

export interface NormalizedStoreFilters {
  category: string;
  gender: StoreGender | "";
  colors: string[];
  sizes: string[];
  search: string;
  sort: StoreSortOption;
  page: number;
  limit: number;
}

export const DEFAULT_STORE_FILTERS: NormalizedStoreFilters = {
  category: "",
  gender: "",
  colors: [],
  sizes: [],
  search: "",
  sort: "popular",
  page: 1,
  limit: 12,
};

export const EMPTY_STORE_FACETS: StoreCatalogFacets = {
  categories: [],
  colors: [],
  sizes: [],
};

interface StorefrontState {
  activeSlug: string | null;
  tenant: StorefrontProfile | null;

  items: StoreProductCardItem[];
  total: number;
  page: number;
  totalPages: number;
  facets: StoreCatalogFacets;
  filters: NormalizedStoreFilters;

  isCatalogLoading: boolean;
  hasLoadedCatalog: boolean;
  catalogError: string | null;
  latestRequestId: number;
  lastHydratedCatalog: StoreCatalogResponse | null;

  newCollectionItems: StoreProductCardItem[];
  newCollectionSlug: string | null;
  isNewCollectionLoading: boolean;
  hasLoadedNewCollection: boolean;

  isSearchOpen: boolean;
  isBagOpen: boolean;

  bagsBySlug: Record<string, StoreBagItem[]>;

  hydrateTenant: (tenant: StorefrontProfile) => void;
  hydrateCatalog: (slug: string, catalog: StoreCatalogResponse) => void;
  hydrateNewCollection: (slug: string, items: StoreProductCardItem[]) => void;
  setFilters: (partial: Partial<NormalizedStoreFilters>) => void;
  resetFilters: () => void;
  fetchCatalog: (
    slug: string,
    overrideFilters?: Partial<NormalizedStoreFilters>,
    signal?: AbortSignal
  ) => Promise<void>;
  fetchNewCollection: (slug: string, signal?: AbortSignal) => Promise<void>;

  setSearchOpen: (open: boolean) => void;
  setBagOpen: (open: boolean) => void;
  closeAllOverlays: () => void;

  addToBag: (slug: string, item: Omit<StoreBagItem, "quantity">, qty?: number) => void;
  updateBagQuantity: (slug: string, variantId: string, quantity: number) => void;
  removeFromBag: (slug: string, variantId: string) => void;
  clearBag: (slug: string) => void;
}

export const useStorefrontStore = create<StorefrontState>()(
  persist(
    (set, get) => ({
      activeSlug: null,
      tenant: null,

      items: [],
      total: 0,
      page: 1,
      totalPages: 1,
      facets: EMPTY_STORE_FACETS,
      filters: { ...DEFAULT_STORE_FILTERS },

      isCatalogLoading: false,
      hasLoadedCatalog: false,
      catalogError: null,
      latestRequestId: 0,
      lastHydratedCatalog: null,

      newCollectionItems: [],
      newCollectionSlug: null,
      isNewCollectionLoading: false,
      hasLoadedNewCollection: false,

      isSearchOpen: false,
      isBagOpen: false,

      bagsBySlug: {},

      hydrateTenant: (tenant) => {
        const currentSlug = get().activeSlug;
        if (currentSlug !== tenant.slug) {
          set({
            activeSlug: tenant.slug,
            tenant,
            items: [],
            total: 0,
            page: 1,
            totalPages: 1,
            facets: EMPTY_STORE_FACETS,
            filters: { ...DEFAULT_STORE_FILTERS },
            isCatalogLoading: false,
            hasLoadedCatalog: false,
            catalogError: null,
            lastHydratedCatalog: null,
            newCollectionItems: [],
            newCollectionSlug: null,
            isNewCollectionLoading: false,
            hasLoadedNewCollection: false,
            isSearchOpen: false,
            isBagOpen: false,
          });
        } else {
          set({ tenant });
        }
      },

      hydrateCatalog: (slug, catalog) => {
        set({
          activeSlug: slug,
          items: catalog.items,
          total: catalog.total,
          page: catalog.page,
          totalPages: catalog.totalPages,
          facets: catalog.facets,
          isCatalogLoading: false,
          hasLoadedCatalog: true,
          catalogError: null,
          lastHydratedCatalog: catalog,
        });
      },

      hydrateNewCollection: (slug, items) => {
        set({
          newCollectionSlug: slug,
          newCollectionItems: items,
          isNewCollectionLoading: false,
          hasLoadedNewCollection: true,
        });
      },

      setFilters: (partial) => {
        set((state) => ({
          filters: {
            ...state.filters,
            ...partial,
          },
        }));
      },

      resetFilters: () => {
        set({ filters: { ...DEFAULT_STORE_FILTERS } });
      },

      fetchCatalog: async (slug, overrideFilters, signal) => {
        const nextFilters: NormalizedStoreFilters = {
          ...get().filters,
          ...overrideFilters,
        };
        const requestId = get().latestRequestId + 1;
        const shouldFetchFacets = !get().hasLoadedCatalog || get().activeSlug !== slug;

        set({
          activeSlug: slug,
          filters: nextFilters,
          isCatalogLoading: true,
          catalogError: null,
          latestRequestId: requestId,
        });

        try {
          const response = await storeApi.getCatalog(
            slug,
            {
              category: nextFilters.category || undefined,
              gender: nextFilters.gender || undefined,
              colors: nextFilters.colors,
              sizes: nextFilters.sizes,
              includeFacets: shouldFetchFacets,
              search: nextFilters.search || undefined,
              sort: nextFilters.sort,
              page: nextFilters.page,
              limit: nextFilters.limit,
            },
            signal
          );

          if (get().latestRequestId !== requestId) return;

          set((state) => ({
            items: response.items,
            total: response.total,
            page: response.page,
            totalPages: response.totalPages,
            facets: shouldFetchFacets ? response.facets : state.facets,
            isCatalogLoading: false,
            hasLoadedCatalog: true,
            catalogError: null,
          }));
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") {
            if (get().latestRequestId === requestId) {
              set({ isCatalogLoading: false });
            }
            return;
          }
          if (get().latestRequestId !== requestId) return;

          const message =
            err instanceof Error
              ? err.message
              : "No pudimos cargar el catálogo en este momento.";

          set({
            items: [],
            isCatalogLoading: false,
            hasLoadedCatalog: true,
            catalogError: message,
          });
        }
      },

      fetchNewCollection: async (slug, signal) => {
        if (get().hasLoadedNewCollection && get().newCollectionSlug === slug) return;

        set({ isNewCollectionLoading: true, newCollectionSlug: slug });
        try {
          const response = await storeApi.getCatalog(
            slug,
            { sort: "newest", recentDays: 30, limit: 12, includeFacets: false },
            signal
          );
          if (get().newCollectionSlug !== slug) return;

          set({
            newCollectionItems: response.items,
            newCollectionSlug: slug,
            isNewCollectionLoading: false,
            hasLoadedNewCollection: true,
          });
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") {
            set({ isNewCollectionLoading: false });
            return;
          }
          if (get().newCollectionSlug !== slug) return;
          set({
            newCollectionItems: [],
            newCollectionSlug: slug,
            isNewCollectionLoading: false,
            hasLoadedNewCollection: true,
          });
        }
      },

      setSearchOpen: (open) =>
        set({
          isSearchOpen: open,
          ...(open ? { isBagOpen: false } : {}),
        }),

      setBagOpen: (open) =>
        set({
          isBagOpen: open,
          ...(open ? { isSearchOpen: false } : {}),
        }),

      closeAllOverlays: () =>
        set({
          isSearchOpen: false,
          isBagOpen: false,
        }),

      addToBag: (slug, item, qty = 1) => {
        set((state) => {
          const currentBag = state.bagsBySlug[slug] ?? [];
          const maxAllowed = item.stock > 0 ? item.stock : 99;
          const existingIndex = currentBag.findIndex((i) => i.variantId === item.variantId);

          let nextBag: StoreBagItem[];
          if (existingIndex > -1) {
            nextBag = currentBag.map((entry, idx) =>
              idx === existingIndex
                ? { ...entry, quantity: Math.min(maxAllowed, entry.quantity + qty) }
                : entry
            );
          } else {
            nextBag = [
              ...currentBag,
              {
                ...item,
                quantity: Math.min(maxAllowed, Math.max(1, qty)),
              },
            ];
          }

          return {
            bagsBySlug: {
              ...state.bagsBySlug,
              [slug]: nextBag,
            },
          };
        });
      },

      updateBagQuantity: (slug, variantId, quantity) => {
        set((state) => {
          const currentBag = state.bagsBySlug[slug] ?? [];
          const nextBag =
            quantity <= 0
              ? currentBag.filter((item) => item.variantId !== variantId)
              : currentBag.map((item) => {
                  if (item.variantId !== variantId) return item;
                  const maxAllowed = item.stock > 0 ? item.stock : 99;
                  return { ...item, quantity: Math.min(maxAllowed, quantity) };
                });

          return {
            bagsBySlug: {
              ...state.bagsBySlug,
              [slug]: nextBag,
            },
          };
        });
      },

      removeFromBag: (slug, variantId) => {
        set((state) => {
          const currentBag = state.bagsBySlug[slug] ?? [];
          return {
            bagsBySlug: {
              ...state.bagsBySlug,
              [slug]: currentBag.filter((item) => item.variantId !== variantId),
            },
          };
        });
      },

      clearBag: (slug) => {
        set((state) => ({
          bagsBySlug: {
            ...state.bagsBySlug,
            [slug]: [],
          },
        }));
      },
    }),
    {
      name: "koda_storefront_bag",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ bagsBySlug: state.bagsBySlug }),
    }
  )
);

export function countActiveStoreFilters(filters: NormalizedStoreFilters): number {
  let count = 0;
  if (filters.category) count += 1;
  if (filters.gender) count += 1;
  count += filters.colors.length;
  count += filters.sizes.length;
  if (filters.search) count += 1;
  return count;
}
