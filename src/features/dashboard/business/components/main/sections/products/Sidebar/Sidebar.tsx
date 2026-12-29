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

export default function Sidebar({ onCloseMobile }: SidebarProps) {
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

    return (
        <aside
            ref={containerRef}
            className="flex h-full w-full flex-col overflow-y-auto bg-background px-4 py-6 sm:px-5"
        >
            <SidebarHeader />

            <CategoryTree
                categories={categories}
                products={products}
                productsByCategory={productsByCategory}
                loadingCategories={loadingCategories}
                selectedProductId={selectedProductId}
                onExpandCategory={loadCategoryProducts}
                onSelectProduct={handleSelectProduct}
                onSetView={handleSetView}
            />
        </aside>
    );
}
