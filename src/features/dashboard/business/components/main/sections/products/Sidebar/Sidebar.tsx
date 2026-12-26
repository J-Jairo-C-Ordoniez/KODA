'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useProductsStore } from '@/store/useProductsStore';
import useProductSidebarCatalog from '@/features/dashboard/business/hooks/useProductSidebarCatalog';
import type { ToastType } from '@/shared/hooks/useToast';

import SidebarHeader from '@/features/dashboard/business/components/main/sections/products/Sidebar/ui/SidebarHeader';
import CategoryTree from '@/features/dashboard/business/components/main/sections/products/Sidebar/ui/CategoryTree';

type ToastHandler = (type: ToastType, message: string, description?: string) => void;

interface SidebarProps {
    showToast?: ToastHandler;
    onCloseMobile?: () => void;
}

export default function Sidebar({ showToast, onCloseMobile }: SidebarProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const {
        categories,
        products,
        productsByCategory,
        loadingCategories,
        selectedProductId,
    } = useProductsStore();
    const {
        loadCategoryProducts,
        setSelectedProduct,
        setActiveView,
        saveCategory,
        deleteCategory,
        saveProduct,
        deleteProduct,
    } = useProductSidebarCatalog();

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from('.gsap-menu-item', {
                x: -10,
                opacity: 0,
                stagger: 0.05,
                duration: 0.4,
                ease: 'power2.out',
            });
        }, containerRef);
        return () => ctx.revert();
    }, []);

    const triggerMobileClose = () => {
        if (typeof window !== 'undefined' && window.innerWidth < 768 && onCloseMobile) {
            onCloseMobile();
        }
    };

    const handleSelectProduct = (productId: string | null) => {
        setSelectedProduct(productId);
        triggerMobileClose();
    };

    const handleSetView = (view: any, editingItem?: any) => {
        setActiveView(view, editingItem);
        triggerMobileClose();
    };

    const handleUpdateCategoryInline = async (categoryId: string, data: { name: string }) => {
        const cat = categories.find(c => c.categoryId === categoryId);
        if (!cat) return { success: false, error: 'Categoría no encontrada' };
        const res = await saveCategory(
            {
                name: data.name,
                description: cat.description ?? undefined,
                icon: cat.icon ?? undefined,
            },
            cat
        );
        if (res.success) {
            showToast?.('success', 'Categoría actualizada', 'El nombre se guardó correctamente.');
        } else {
            showToast?.('error', 'No se pudo actualizar', res.error);
        }
        return res;
    };

    const handleDeleteCategory = async (categoryId: string) => {
        const cat = categories.find(c => c.categoryId === categoryId);
        const label = cat?.name ? `"${cat.name}"` : 'esta categoría';
        if (!window.confirm(`¿Estás seguro de que deseas eliminar ${label}?`)) {
            return { success: false };
        }
        const res = await deleteCategory(categoryId);
        if (res.success) {
            showToast?.('success', 'Categoría eliminada', 'Se removió del catálogo.');
        } else {
            showToast?.('error', 'No se pudo eliminar la categoría', res.error);
        }
        return res;
    };

    const handleUpdateProductInline = async (
        productId: string,
        data: { name: string; categoryId: string; gender: string },
    ) => {
        const prod = products.find(p => p.productId === productId);
        if (!prod) return { success: false, error: 'Producto no encontrado' };
        const res = await saveProduct({ ...prod, name: data.name }, prod);
        if (res.success) {
            showToast?.('success', 'Producto actualizado', 'El nombre se guardó correctamente.');
        } else {
            showToast?.('error', 'No se pudo actualizar', res.error);
        }
        return res;
    };

    const handleDeleteProduct = async (productId: string) => {
        const prod = products.find(p => p.productId === productId);
        const label = prod?.name ? `"${prod.name}"` : 'este producto';
        if (!window.confirm(`¿Estás seguro de que deseas eliminar ${label}?`)) {
            return { success: false };
        }
        const res = await deleteProduct(productId);
        if (res.success) {
            showToast?.('success', 'Producto eliminado', 'Se removió del catálogo.');
        } else {
            showToast?.('error', 'No se pudo eliminar el producto', res.error);
        }
        return res;
    };

    return (
        <aside
            ref={containerRef}
            className="w-full h-full bg-background py-4 px-2 md:px-4 xl:px-10 flex flex-col overflow-y-auto"
        >
            <SidebarHeader
                selectedProductId={selectedProductId}
                onSelectAll={() => handleSelectProduct(null)}
            />

            <CategoryTree
                categories={categories}
                products={products}
                productsByCategory={productsByCategory}
                loadingCategories={loadingCategories}
                selectedProductId={selectedProductId}
                onExpandCategory={loadCategoryProducts}
                onSelectProduct={handleSelectProduct}
                onUpdateCategory={handleUpdateCategoryInline}
                onDeleteCategory={handleDeleteCategory}
                onUpdateProduct={handleUpdateProductInline}
                onDeleteProduct={handleDeleteProduct}
                onSetView={handleSetView}
            />
        </aside>
    );
}
