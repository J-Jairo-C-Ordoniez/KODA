'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { CaretRightIcon, SpinnerGapIcon } from '@phosphor-icons/react';
import { useProductsStore } from '@/store/useProductsStore';
import useProducts from '@/features/dashboard/business/hooks/useProducts';
import type { Product, Variant } from '@/features/dashboard/business/api/products.api';
import type { ToastType } from '@/shared/hooks/useToast';

import VariantCard from '@/features/dashboard/business/components/main/sections/products/Main/ui/VariantCard';
import VariantCardSkeleton from '@/features/dashboard/business/components/main/sections/products/Main/ui/VariantCardSkeleton';
import VariantForm from '@/features/dashboard/business/components/main/sections/products/Main/ui/VariantForm';
import ProductForm from '@/features/dashboard/business/components/main/sections/products/Main/ui/ProductForm';
import CategoryForm from '@/features/dashboard/business/components/main/sections/products/Main/ui/CategoryForm';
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
        activeView,
        selectedProductId,
        editingItem,
        products,
        categories,
        variants,
        variantsHasMore,
        isLoadingVariants,
        isLoadingMore,
        error,
        setActiveView,
        setSelectedProduct,
    } = useProductsStore();

    const {
        isSaving,
        loadVariants,
        loadMoreVariants,
        saveVariant,
        updateVariantStock,
        deleteVariant,
        saveProduct,
        deleteProduct,
        saveCategory,
        deleteCategory,
    } = useProducts();

    const [selectedVariant, setSelectedVariant] = useState<VariantWithProductName | null>(null);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);

    // Lazy load initial 12 variants or the selected product's variants
    useEffect(() => {
        void loadVariants(selectedProductId);
    }, [selectedProductId, loadVariants]);

    // Infinite scroll (Instagram style)
    useEffect(() => {
        if (activeView !== 'grid' || !variantsHasMore) return;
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
    }, [activeView, variantsHasMore, selectedProductId, loadMoreVariants, variants.length]);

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

    const handleSaveCategory = async (formData: any) => {
        const res = await saveCategory(formData, editingItem);
        if (res.success) {
            showToast('success', editingItem ? 'Categoría actualizada' : 'Categoría creada', 'Los cambios se han guardado.');
            setActiveView('grid');
        } else {
            showToast('error', 'Error al guardar categoría', res.error);
        }
        return res;
    };

    const handleSaveProduct = async (formData: any) => {
        const res = await saveProduct(formData, editingItem);
        if (res.success) {
            showToast('success', editingItem ? 'Producto actualizado' : 'Producto creado', 'El producto se ha guardado.');
            setActiveView('grid');
        } else {
            showToast('error', 'Error al guardar producto', res.error);
        }
        return res;
    };

    const handleDeleteCategory = async (categoryId: string) => {
        const res = await deleteCategory(categoryId);
        if (res.success) {
            showToast('success', 'Categoría eliminada', 'Se removió del catálogo.');
            setActiveView('grid');
        } else {
            showToast('error', 'No se pudo eliminar la categoría', res.error);
        }
        return res;
    };

    const handleDeleteProduct = async (productId: string) => {
        const res = await deleteProduct(productId);
        if (res.success) {
            showToast('success', 'Producto eliminado', 'El producto se removió del catálogo.');
            if (selectedProductId === productId) {
                setSelectedProduct(null);
            }
            setActiveView('grid');
        } else {
            showToast('error', 'No se pudo eliminar el producto', res.error);
        }
        return res;
    };

    const handleSaveVariant = async (formData: any) => {
        const targetProductId = selectedVariant?.productId || selectedProductId;
        const res = await saveVariant(formData, selectedVariant, targetProductId);
        if (res.success) {
            showToast('success', selectedVariant ? 'Variante actualizada' : 'Variante creada', 'Los cambios se guardaron con éxito.');
            setSelectedVariant(null);
            setActiveView('grid');
        } else {
            showToast('error', 'Error al guardar variante', res.error);
        }
        return res;
    };

    const handleQuickUpdateStock = async (variantId: string, stock: number) => {
        const res = await updateVariantStock(variantId, stock);
        if (res.success) {
            showToast('success', 'Stock actualizado', `La cantidad disponible quedó en ${stock}.`);
        } else {
            showToast('error', 'Error de actualización', res.error);
        }
        return res;
    };

    const handleDeleteVariant = async (variantId: string) => {
        const res = await deleteVariant(variantId);
        if (res.success) {
            showToast('success', 'Variante eliminada', 'La variante se removió del catálogo.');
            setSelectedVariant(null);
            setActiveView('grid');
        } else {
            showToast('error', 'Error al eliminar', res.error);
        }
        return res;
    };

    const openVariantForm = (variant: VariantWithProductName | null = null) => {
        setSelectedVariant(variant);
        setActiveView(variant ? 'edit-variant' : 'create-variant', variant);
    };

    if (isLoadingVariants && variants.length === 0 && activeView === 'grid' && !error) {
        return (
            <div className="flex h-full w-full items-center justify-center bg-background py-20">
                <Loader />
            </div>
        );
    }

    return (
        <main className="w-full space-y-8">
            {activeView === 'create-category' && (
                <CategoryForm
                    editingCategory={editingItem}
                    onCancel={() => setActiveView('grid')}
                    onSave={handleSaveCategory}
                    onDelete={handleDeleteCategory}
                    isSaving={isSaving}
                />
            )}

            {activeView === 'create-product' && (
                <ProductForm
                    categories={categories}
                    editingProduct={editingItem}
                    onCancel={() => setActiveView('grid')}
                    onSave={handleSaveProduct}
                    onDelete={handleDeleteProduct}
                    isSaving={isSaving}
                />
            )}

            {(activeView === 'create-variant' || activeView === 'edit-variant') && (() => {
                const targetProductId = selectedVariant?.productId || selectedProductId || '';
                const targetProduct =
                    products.find(product => product.productId === targetProductId) ?? selectedProduct;
                const targetCategoryId =
                    selectedVariant?.product?.categoryId || targetProduct?.categoryId;
                const targetCategoryName =
                    categories.find(category => category.categoryId === targetCategoryId)?.name
                    || selectedCategory?.name;

                return (
                    <VariantForm
                        editingVariant={selectedVariant}
                        productId={targetProductId}
                        productName={selectedVariant?.productName || targetProduct?.name}
                        categoryName={targetCategoryName}
                        onCancel={() => {
                            setSelectedVariant(null);
                            setActiveView('grid');
                        }}
                        onSave={handleSaveVariant}
                        onDelete={handleDeleteVariant}
                        isSaving={isSaving}
                    />
                );
            })()}

            {activeView === 'grid' && (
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

                        {selectedProductId && (
                            <div className="flex items-center shrink-0">
                                <Button
                                    variant="dark"
                                    shape="pill"
                                    onClick={() => openVariantForm()}
                                >
                                    Nueva variante
                                </Button>
                            </div>
                        )}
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
                                        ? 'Agrega una variante con talla, color, precio y stock para empezar a vender este producto.'
                                        : 'Selecciona un producto del menú lateral para ver sus variantes o crea un producto nuevo.'}
                                </p>
                            </header>

                            <div className="mt-8 sm:mt-10">
                                {selectedProduct ? (
                                    <Button
                                        variant="dark"
                                        shape="pill"
                                        size="lg"
                                        onClick={() => openVariantForm()}
                                    >
                                        Crear primera variante
                                    </Button>
                                ) : (
                                    <Button
                                        variant="dark"
                                        shape="pill"
                                        size="lg"
                                        onClick={() => setActiveView('create-product')}
                                    >
                                        Nuevo producto
                                    </Button>
                                )}
                            </div>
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
                                        onClick={() => openVariantForm(variant)}
                                        onUpdateStock={handleQuickUpdateStock}
                                    />
                                ))}
                            </div>

                            {variantsHasMore && (
                                <div
                                    ref={loadMoreRef}
                                    className="flex items-center justify-center py-6 text-sm font-medium text-primary/55 gap-2"
                                >
                                    {isLoadingMore && (
                                        <>
                                            <SpinnerGapIcon size={18} className="animate-spin" />
                                            <span>Cargando más prendas...</span>
                                        </>
                                    )}
                                </div>
                            )}
                        </>
                    ) : null}
                </section>
            )}
        </main>
    );
}
