'use client';

import { useEffect, useState } from 'react';
import {
  CaretDownIcon,
  CaretRightIcon,
  FolderIcon,
  FolderOpenIcon,
  PackageIcon,
  PencilSimpleIcon,
  PlusIcon,
  SpinnerGapIcon,
  SquaresFourIcon,
} from '@phosphor-icons/react';
import type { Category, Product } from '@/features/dashboard/business/api/products.api';
import type { ActiveView } from '@/store/useProductsStore';
import { cn } from '@/shared/utils/cn';

interface CategoryTreeProps {
  categories: Category[];
  products: Product[];
  productsByCategory: Record<string, Product[]>;
  loadingCategories: Record<string, boolean>;
  selectedProductId: string | null;
  onExpandCategory: (categoryId: string) => void;
  onSelectProduct: (productId: string | null) => void;
  onSetView: (view: ActiveView, editingItem?: any) => void;
}

const sectionTitleClass =
  'px-3 text-xs font-medium uppercase tracking-wider text-foreground/45 sm:text-sm';

const menuItemBaseClass =
  'gsap-menu-item group flex w-full cursor-pointer items-center justify-between gap-3 rounded-full px-4 py-2.5 text-left text-base font-normal leading-relaxed outline-offset-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:text-lg md:text-xl';

export default function CategoryTree({
  categories,
  products,
  productsByCategory,
  loadingCategories,
  selectedProductId,
  onExpandCategory,
  onSelectProduct,
  onSetView,
}: CategoryTreeProps) {
  const [expandedCategoryId, setExpandedCategoryId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedProductId) return;

    const product = products.find(item => item.productId === selectedProductId);
    if (product) {
      setExpandedCategoryId(product.categoryId);
    }
  }, [selectedProductId, products]);

  const isViewingAll = selectedProductId === null;

  return (
    <nav className="flex w-full flex-col gap-6" aria-label="Navegación de Productos">
      {/* Vista general */}
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          aria-pressed={isViewingAll}
          onClick={() => {
            setExpandedCategoryId(null);
            onSelectProduct(null);
          }}
          className={cn(
            menuItemBaseClass,
            isViewingAll
              ? 'bg-primary text-background shadow-sm'
              : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
          )}
        >
          <span className="flex min-w-0 items-center gap-3">
            <SquaresFourIcon size={22} weight="regular" className="shrink-0" aria-hidden="true" />
            <span className="truncate">Ver todo</span>
          </span>
        </button>
      </div>

      {/* Acciones */}
      <section className="flex flex-col gap-2">
        <h3 className={sectionTitleClass}>Acciones</h3>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => onSetView('create-category')}
            className={cn(
              menuItemBaseClass,
              'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
            )}
          >
            <span className="flex min-w-0 items-center gap-3">
              <PlusIcon size={22} weight="regular" className="shrink-0" aria-hidden="true" />
              <span className="truncate">Nueva categoría</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSetView('create-product')}
            className={cn(
              menuItemBaseClass,
              'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
            )}
          >
            <span className="flex min-w-0 items-center gap-3">
              <PlusIcon size={22} weight="regular" className="shrink-0" aria-hidden="true" />
              <span className="truncate">Nuevo producto</span>
            </span>
          </button>
        </div>
      </section>

      {/* Estructura */}
      <section className="flex flex-col gap-2">
        <h3 className={sectionTitleClass}>Estructura</h3>

        {categories.length === 0 ? (
          <p className="px-4 py-4 text-sm font-normal leading-relaxed text-foreground/60">
            No hay categorías registradas.
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {categories.map(category => {
              const isExpanded = expandedCategoryId === category.categoryId;
              const categoryProducts = productsByCategory[category.categoryId] ?? [];
              const isCategoryLoading = Boolean(loadingCategories[category.categoryId]);
              const productCount =
                productsByCategory[category.categoryId]?.length ??
                category._count?.products ??
                0;
              const CategoryIcon = isExpanded ? FolderOpenIcon : FolderIcon;

              const toggleCategory = () => {
                const next = expandedCategoryId === category.categoryId ? null : category.categoryId;
                setExpandedCategoryId(next);
                if (next) {
                  onExpandCategory(next);
                }
              };

              return (
                <li key={category.categoryId} className="group/category flex flex-col gap-1">
                  <div
                    role="button"
                    tabIndex={0}
                    aria-expanded={isExpanded}
                    onClick={toggleCategory}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleCategory();
                      }
                    }}
                    className={cn(
                      menuItemBaseClass,
                      isExpanded
                        ? 'bg-primary/8 text-primary'
                        : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
                    )}
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-3">
                      <CategoryIcon size={22} weight="regular" className="shrink-0" aria-hidden="true" />
                      <span className="truncate">{category.name}</span>
                    </span>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="hidden rounded-full px-1.5 py-0.5 text-sm font-medium tabular-nums text-foreground/60 md:inline md:group-hover/category:hidden md:group-focus-within/category:hidden">
                        {productCount}
                      </span>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onSetView('create-category', category);
                        }}
                        className="inline-flex size-7 items-center justify-center rounded-full text-foreground/55 transition-colors hover:bg-primary/10 hover:text-primary md:hidden md:group-hover/category:inline-flex md:group-focus-within/category:inline-flex cursor-pointer"
                        aria-label={`Editar categoría ${category.name}`}
                        title={`Editar ${category.name}`}
                      >
                        <PencilSimpleIcon size={17} weight="regular" aria-hidden="true" />
                      </button>

                      {isExpanded ? (
                        <CaretDownIcon size={16} weight="regular" className="text-foreground/45" aria-hidden="true" />
                      ) : (
                        <CaretRightIcon size={16} weight="regular" className="text-foreground/45" aria-hidden="true" />
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <ul className="ml-7 flex flex-col gap-1 border-l border-primary/10 py-1 pl-3">
                      {isCategoryLoading ? (
                        <li className="flex items-center gap-2 px-4 py-2 text-sm font-normal text-foreground/55">
                          <SpinnerGapIcon size={15} className="animate-spin" />
                          Cargando productos...
                        </li>
                      ) : categoryProducts.length === 0 ? (
                        <li className="px-4 py-2 text-sm font-normal leading-relaxed text-foreground/55">
                          Sin productos
                        </li>
                      ) : (
                        categoryProducts.map(product => {
                          const isSelected = selectedProductId === product.productId;

                          return (
                            <li
                              key={product.productId}
                              onClick={() => onSelectProduct(product.productId)}
                              className={cn(
                                'group/product flex items-center justify-between gap-2 rounded-full px-4 py-2 text-base font-normal leading-relaxed transition-colors duration-200 cursor-pointer sm:text-[17px]',
                                isSelected
                                  ? 'bg-primary text-background shadow-sm'
                                  : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
                              )}
                            >
                              <div className="flex min-w-0 flex-1 items-center gap-3">
                                <PackageIcon size={20} weight="regular" className="shrink-0" aria-hidden="true" />
                                <span className="truncate">{product.name}</span>
                              </div>

                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  onSetView('create-product', product);
                                }}
                                className={cn(
                                  'inline-flex size-7 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer md:opacity-0 md:group-hover/product:opacity-100 md:group-focus-within/product:opacity-100',
                                  isSelected
                                    ? 'text-background/80 hover:bg-background/20 hover:text-background md:opacity-100'
                                    : 'text-foreground/55 hover:bg-primary/10 hover:text-primary'
                                )}
                                aria-label={`Editar producto ${product.name}`}
                                title={`Editar ${product.name}`}
                              >
                                <PencilSimpleIcon size={16} weight="regular" aria-hidden="true" />
                              </button>
                            </li>
                          );
                        })
                      )}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </nav>
  );
}
