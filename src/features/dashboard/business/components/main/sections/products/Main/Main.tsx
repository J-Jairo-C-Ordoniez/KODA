'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { CaretRightIcon, SpinnerGapIcon, TrashIcon } from '@phosphor-icons/react';
import { useProductsStore } from '@/store/useProductsStore';
import useProducts from '@/features/dashboard/business/hooks/useProducts';
import type { Product, Variant } from '@/features/dashboard/business/api/products.api';
import type { ToastType } from '@/shared/hooks/useToast';

import VariantCard from '@/features/dashboard/business/components/main/sections/products/Main/ui/VariantCard';
import VariantForm from '@/features/dashboard/business/components/main/sections/products/Main/ui/VariantForm';
import ProductForm from '@/features/dashboard/business/components/main/sections/products/Main/ui/ProductForm';
import CategoryForm from '@/features/dashboard/business/components/main/sections/products/Main/ui/CategoryForm';
import Loader from '@/shared/components/Loader';
import Error from '@/shared/components/Error';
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

    const handleDeleteSelectedProduct = async () => {
        if (!selectedProduct) return;
        if (!window.confirm(`¿Estás seguro de que deseas eliminar "${selectedProduct.name}"?`)) {
            return;
        }
        const res = await deleteProduct(selectedProduct.productId);
        if (res.success) {
            showToast('success', 'Producto eliminado', 'El producto se removió del catálogo.');
            setSelectedProduct(null);
        } else {
            showToast('error', 'No se pudo eliminar el producto', res.error);
        }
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
                    isSaving={isSaving}
                />
            )}

            {activeView === 'create-product' && (
                <ProductForm
                    categories={categories}
                    editingProduct={editingItem}
                    onCancel={() => setActiveView('grid')}
                    onSave={handleSaveProduct}
                    isSaving={isSaving}
                />
            )}

            {(activeView === 'create-variant' || activeView === 'edit-variant') && (
                <VariantForm
                    editingVariant={selectedVariant}
                    productId={selectedVariant?.productId || selectedProductId || ''}
                    productName={selectedVariant?.productName || selectedProduct?.name}
                    onCancel={() => {
                        setSelectedVariant(null);
                        setActiveView('grid');
                    }}
                    onSave={handleSaveVariant}
                    onDelete={handleDeleteVariant}
                    isSaving={isSaving}
                />
            )}

            {activeView === 'grid' && (
                <section className="space-y-6 animate-in fade-in duration-500">
                    <header className="flex flex-col gap-4 border-b border-primary/10 pb-6 @2xl:flex-row @2xl:items-center @2xl:justify-between">
                        <nav
                            className="flex flex-wrap items-center gap-3 text-base font-normal leading-relaxed text-foreground/75 sm:text-lg md:text-xl"
                            aria-label="Ubicación del Productos"
                        >
                            <span>Productos</span>
                            <CaretRightIcon
                                size={20}
                                weight="bold"
                                className="text-foreground/30"
                            />
                            {selectedCategory && (
                                <>
                                    <span>{selectedCategory.name}</span>
                                    <CaretRightIcon
                                        size={20}
                                        weight="bold"
                                        className="text-foreground/30"
                                    />
                                </>
                            )}
                            <span>
                                {selectedProduct ? selectedProduct.name : 'Todos los productos'}
                            </span>
                            {selectedProduct && !selectedProduct.isPublic && (
                                <span className="rounded-full bg-primary/5 px-2.5 py-0.5 text-xs font-semibold text-primary/65">
                                    Oculto en tienda pública
                                </span>
                            )}
                        </nav>

                        {selectedProductId && (
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    variant='secondary'
                                    onClick={() => setActiveView('create-product', selectedProduct)}
                                >
                                    Editar producto
                                </Button>
                                <button
                                    type="button"
                                    onClick={handleDeleteSelectedProduct}
                                    disabled={isSaving}
                                    title="Eliminar producto"
                                    aria-label="Eliminar producto"
                                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-red-500/25 bg-background px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                                >
                                    <TrashIcon size={16} weight="bold" />
                                    <span>Eliminar</span>
                                </button>
                                <Button
                                    variant='primary'
                                    onClick={() => openVariantForm()}
                                >
                                    Nueva variante
                                </Button>
                            </div>
                        )}
                    </header>

                    {error && (
                        <div className="space-y-3">
                            <Error message={error} />
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => void loadVariants(selectedProductId)}
                            >
                                Reintentar
                            </Button>
                        </div>
                    )}

                    {!error && displayedVariants.length === 0 ? (
                        <div className="flex min-h-80 w-full flex-col items-center justify-center rounded-2xl border border-primary/10 bg-background-card px-6 py-20 text-center shadow-sm">
                            <h3 className="text-xl font-bold text-primary tracking-tight">
                                {selectedProduct ? 'Sin variantes registradas' : 'Tu catálogo está listo para organizarse'}
                            </h3>
                            <p className="my-2 max-w-md text-sm leading-relaxed text-primary/60">
                                {selectedProduct
                                    ? 'Crea una variante con precio, color, talla y stock inicial para empezar a vender este producto.'
                                    : 'Selecciona un producto del menú lateral para ver sus variantes, o crea un producto nuevo para empezar a cargar inventario.'}
                            </p>
                            {selectedProduct && (
                                <Button
                                    variant='primary'
                                    onClick={() => openVariantForm()}
                                >
                                    Crear primera variante
                                </Button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className={`grid grid-cols-1 gap-6 @lg:grid-cols-2 ${isSidebarOpen ? '' : '@4xl:grid-cols-3'}`}>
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
                    )}
                </section>
            )}
        </main>
    );
}
