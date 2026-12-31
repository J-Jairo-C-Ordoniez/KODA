'use client';

import { useEffect, useMemo, useRef } from 'react';
import { CaretRightIcon, SpinnerGapIcon } from '@phosphor-icons/react';
import { useProductsStore } from '@/store/useProductsStore';
import useProducts from '@/features/dashboard/business/hooks/useProducts';
import type { Product, Variant } from '@/features/dashboard/business/api/products.api';
import type { ToastType } from '@/shared/hooks/useToast';

import VariantCard from '@/features/dashboard/business/components/main/sections/products/Main/ui/VariantCard';
import VariantCardSkeleton from '@/features/dashboard/business/components/main/sections/products/Main/ui/VariantCardSkeleton';
import Loader from '@/shared/components/Loader';
import Button from '@/shared/components/Button';

type ToastHandler = (type: ToastType, message: string, description?: string) => void;
type VariantWithProductName = Variant & { productName?: string };

interface ProductsMainProps {
  showToast: ToastHandler;
  isSidebarOpen: boolean;
}

export default function ProductsMain({ showToast, isSidebarOpen }: ProductsMainProps) {
  const {
    selectedProductId,
    products,
    categories,
    variants,
    variantsHasMore,
    isLoadingVariants,
    isLoadingMore,
    error,
  } = useProductsStore();

  const {
    loadVariants,
    loadMoreVariants,
    updateVariantStock,
  } = useProducts();

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void loadVariants(selectedProductId);
  }, [selectedProductId, loadVariants]);

  useEffect(() => {
    if (!variantsHasMore) return;
    const target = loadMoreRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMoreVariants(selectedProductId);
        }
      },
      { rootMargin: '300px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [variantsHasMore, selectedProductId, loadMoreVariants, variants.length]);

  const selectedProduct = useMemo<Product | null>(() => {
    if (!selectedProductId) return null;
    return products.find(product => product.productId === selectedProductId) ?? null;
  }, [products, selectedProductId]);

  const selectedCategory = useMemo(() => {
    if (!selectedProduct) return null;
    return categories.find(category => category.categoryId === selectedProduct.categoryId) ?? null;
  }, [categories, selectedProduct]);

  const displayedVariants = useMemo<VariantWithProductName[]>(() => {
    return variants.map(variant => ({
      ...variant,
      productName: variant.product?.name || selectedProduct?.name || 'Producto',
    }));
  }, [variants, selectedProduct]);

  const handleQuickUpdateStock = async (variantId: string, stock: number) => {
    const res = await updateVariantStock(variantId, stock);
    if (res.success) {
      showToast('success', 'Stock actualizado', `La cantidad disponible quedó en ${stock}.`);
    } else {
      showToast('error', 'Error de actualización', res.error);
    }
    return res;
  };

  if (isLoadingVariants && variants.length === 0 && !error) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-background py-20">
        <Loader />
      </div>
    );
  }

  return (
    <main className="w-full space-y-8">
      <section className="space-y-5 animate-in fade-in duration-500">
        <header className="flex flex-col gap-4 pt-2 pb-3 sm:pt-4 sm:pb-5 @2xl:flex-row @2xl:items-end @2xl:justify-between">
          <nav
            className="flex flex-wrap items-center gap-2 text-lg font-semibold leading-[1.15] tracking-[-0.025em] sm:text-xl md:text-2xl"
            aria-label="Ubicación de Productos"
          >
            <span className={selectedProduct ? 'text-primary/50' : 'text-primary'}>
              Productos
            </span>
            <CaretRightIcon
              size={18}
              weight="regular"
              aria-hidden="true"
              className="shrink-0 text-foreground/30"
            />
            {selectedCategory && (
              <>
                <span className="text-primary/50">{selectedCategory.name}</span>
                <CaretRightIcon
                  size={18}
                  weight="regular"
                  aria-hidden="true"
                  className="shrink-0 text-foreground/30"
                />
              </>
            )}
            <span className="text-primary">
              {selectedProduct ? selectedProduct.name : 'Todos los productos'}
            </span>
            {selectedProduct && !selectedProduct.isPublic && (
              <span className="ml-1 rounded-full bg-primary/7 px-2.5 py-0.5 text-xs font-medium tracking-normal text-primary/65">
                Oculto en tienda
              </span>
            )}
          </nav>
        </header>

        {error && (
          <article
            aria-label="Error al cargar variantes"
            className="mx-auto flex min-h-[56svh] w-full max-w-3xl flex-col items-center justify-center px-6 py-20 text-center sm:px-8"
          >
            <header className="space-y-4 sm:space-y-5">
              <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] font-medium leading-[1.04] tracking-tight text-primary">
                No pudimos cargar las variantes.
              </h2>
              <p className="mx-auto max-w-lg text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
                {error}
              </p>
            </header>

            <div className="mt-8 sm:mt-10">
              <Button
                variant="dark"
                shape="pill"
                size="lg"
                onClick={() => void loadVariants(selectedProductId)}
              >
                Reintentar
              </Button>
            </div>
          </article>
        )}

        {!error && isLoadingVariants ? (
          <div
            role="status"
            aria-busy="true"
            aria-label="Cargando variantes"
            className={`grid grid-cols-1 gap-4 @2xl:grid-cols-2 ${isSidebarOpen ? '' : '@4xl:grid-cols-3'}`}
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <VariantCardSkeleton key={index} />
            ))}
          </div>
        ) : !error && displayedVariants.length === 0 ? (
          <article
            aria-label={selectedProduct ? 'Sin variantes registradas' : 'Catálogo vacío'}
            className="mx-auto flex min-h-[56svh] w-full max-w-3xl flex-col items-center justify-center px-6 py-20 text-center sm:px-8"
          >
            <header className="space-y-4 sm:space-y-5">
              <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] font-medium leading-[1.04] tracking-tight text-primary">
                {selectedProduct ? 'Sin variantes aún.' : 'Tu catálogo está listo.'}
              </h2>
              <p className="mx-auto max-w-lg text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
                {selectedProduct
                  ? 'No hay variantes cargadas para este producto.'
                  : 'Selecciona un producto del menú lateral para consultar sus variantes y actualizar su stock.'}
              </p>
            </header>
          </article>
        ) : !error ? (
          <>
            <div className={`grid grid-cols-1 gap-4 @2xl:grid-cols-2 ${isSidebarOpen ? '' : '@4xl:grid-cols-3'}`}>
              {displayedVariants.map((variant, index) => (
                <VariantCard
                  key={variant.variantId}
                  variant={variant}
                  productName={variant.productName || selectedProduct?.name || 'Producto'}
                  isProductPublic={variant.product?.isPublic ?? selectedProduct?.isPublic ?? true}
                  eager={index < 3}
                  onUpdateStock={handleQuickUpdateStock}
                />
              ))}
            </div>

            {variantsHasMore && (
              <div
                ref={loadMoreRef}
                className="flex items-center justify-center gap-2 py-6 text-sm font-medium text-primary/55"
              >
                {isLoadingMore && (
                  <>
                    <SpinnerGapIcon size={18} className="animate-spin" aria-hidden="true" />
                    <span>Cargando más prendas...</span>
                  </>
                )}
              </div>
            )}
          </>
        ) : null}
      </section>
    </main>
  );
}
