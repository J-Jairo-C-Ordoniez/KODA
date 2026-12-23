import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  type StoreCatalogFacets,
  type StoreCatalogResponse,
  type StorefrontProfile,
  type StoreProductCardItem,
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
  isCatalogLoading: boolean;
  hasLoadedCatalog: boolean;
  catalogError: string | null;
  latestRequestId: number;
  lastHydratedCatalog: StoreCatalogResponse | null;

  newCollectionItems: StoreProductCardItem[];
  newCollectionSlug: string | null;
  isNewCollectionLoading: boolean;
  hasLoadedNewCollection: boolean;
  newCollectionError: string | null;
  lastHydratedNewCollection: StoreProductCardItem[] | null;

  isSearchOpen: boolean;
  isBagOpen: boolean;

  bagsBySlug: Record<string, StoreBagItem[]>;

  hydrateTenant: (tenant: StorefrontProfile) => void;
  hydrateCatalog: (slug: string, catalog: StoreCatalogResponse) => void;
  hydrateNewCollection: (slug: string, items: StoreProductCardItem[]) => void;
  beginCatalogRequest: (slug: string) => number;
  resolveCatalogRequest: (requestId: number, catalog: StoreCatalogResponse) => void;
  rejectCatalogRequest: (requestId: number, error: string | null) => void;
  beginNewCollectionRequest: (slug: string) => void;
  resolveNewCollectionRequest: (slug: string, items: StoreProductCardItem[]) => void;
  rejectNewCollectionRequest: (slug: string, error: string) => void;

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
      isCatalogLoading: false,
      hasLoadedCatalog: false,
      catalogError: null,
      latestRequestId: 0,
      lastHydratedCatalog: null,

      newCollectionItems: [],
      newCollectionSlug: null,
      isNewCollectionLoading: false,
      hasLoadedNewCollection: false,
      newCollectionError: null,
      lastHydratedNewCollection: null,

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
            isCatalogLoading: false,
            hasLoadedCatalog: false,
            catalogError: null,
            lastHydratedCatalog: null,
            newCollectionItems: [],
            newCollectionSlug: null,
            isNewCollectionLoading: false,
            hasLoadedNewCollection: false,
            newCollectionError: null,
            lastHydratedNewCollection: null,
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
          newCollectionError: null,
          lastHydratedNewCollection: items,
        });
      },

      beginCatalogRequest: (slug) => {
        const requestId = get().latestRequestId + 1;
        set({
          activeSlug: slug,
          isCatalogLoading: true,
          catalogError: null,
          latestRequestId: requestId,
        });
        return requestId;
      },

      resolveCatalogRequest: (requestId, catalog) => {
        if (get().latestRequestId !== requestId) return;
        set({
          items: catalog.items,
          total: catalog.total,
          page: catalog.page,
          totalPages: catalog.totalPages,
          facets: catalog.facets,
          isCatalogLoading: false,
          hasLoadedCatalog: true,
          catalogError: null,
        });
      },

      rejectCatalogRequest: (requestId, error) => {
        if (get().latestRequestId !== requestId) return;
        set({
          ...(error ? { items: [], hasLoadedCatalog: true, catalogError: error } : {}),
          isCatalogLoading: false,
        });
      },

      beginNewCollectionRequest: (slug) => {
        set({
          isNewCollectionLoading: true,
          newCollectionSlug: slug,
          newCollectionError: null,
        });
      },

      resolveNewCollectionRequest: (slug, items) => {
        if (get().newCollectionSlug !== slug) return;
        set({
          newCollectionItems: items,
          isNewCollectionLoading: false,
          hasLoadedNewCollection: true,
          newCollectionError: null,
        });
      },

      rejectNewCollectionRequest: (slug, error) => {
        if (get().newCollectionSlug !== slug) return;
        set({
          newCollectionItems: [],
          isNewCollectionLoading: false,
          hasLoadedNewCollection: true,
          newCollectionError: error,
        });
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
          const maxAllowed = Math.max(0, Math.floor(item.stock));
          const requestedQuantity = Number.isFinite(qty) ? Math.floor(qty) : 1;
          const existingIndex = currentBag.findIndex((i) => i.variantId === item.variantId);

          if (requestedQuantity <= 0) {
            return state;
          }

          if (maxAllowed <= 0) {
            return {
              bagsBySlug: {
                ...state.bagsBySlug,
                [slug]: currentBag.filter((entry) => entry.variantId !== item.variantId),
              },
            };
          }

          let nextBag: StoreBagItem[];
          if (existingIndex > -1) {
            nextBag = currentBag.map((entry, idx) =>
              idx === existingIndex
                ? {
                    ...entry,
                    ...item,
                    quantity: Math.min(maxAllowed, entry.quantity + requestedQuantity),
                  }
                : entry
            );
          } else {
            nextBag = [
              ...currentBag,
              {
                ...item,
                quantity: Math.min(maxAllowed, requestedQuantity),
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
          const requestedQuantity = Number.isFinite(quantity) ? Math.floor(quantity) : 0;
          const nextBag =
            requestedQuantity <= 0
              ? currentBag.filter((item) => item.variantId !== variantId)
              : currentBag.flatMap((item) => {
                  if (item.variantId !== variantId) return item;
                  const maxAllowed = Math.max(0, Math.floor(item.stock));
                  if (maxAllowed <= 0) return [];
                  return { ...item, quantity: Math.min(maxAllowed, requestedQuantity) };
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
