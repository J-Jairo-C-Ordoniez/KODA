'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { ListIcon, MagnifyingGlassIcon, ShoppingBagIcon, XIcon } from '@phosphor-icons/react';
import type { StorefrontProfile } from '@/features/store/api/store.api';
import { lockBodyScroll } from '@/shared/utils/bodyScrollLock';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import StoreBagDrawer from '@/features/store/components/Header/ui/StoreBagDrawer';
import Link from 'next/link';
import StoreMobileMenu from '@/features/store/components/Header/ui/StoreMobileMenu';
import StoreSearchCurtain from '@/features/store/components/Header/ui/StoreSearchCurtain';
import {
  hasStoreNavigationContext,
  parseFiltersFromSearchParams,
} from '@/features/store/utils/storeFilters';

interface Props {
  tenant: StorefrontProfile;
}

const DEPARTMENT_TABS = [
  { label: 'Todo', value: '' },
  { label: 'Mujer', value: 'mujer' },
  { label: 'Hombre', value: 'hombre' },
] as const;

export default function Header({ tenant }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { slug, businessName, whatsApp } = tenant;

  const hydrateTenant = useStorefrontStore((s) => s.hydrateTenant);
  const isSearchOpen = useStorefrontStore((s) => s.isSearchOpen);
  const isBagOpen = useStorefrontStore((s) => s.isBagOpen);
  const setSearchOpen = useStorefrontStore((s) => s.setSearchOpen);
  const setBagOpen = useStorefrontStore((s) => s.setBagOpen);
  const closeAllOverlays = useStorefrontStore((s) => s.closeAllOverlays);
  const bagItems = useStorefrontStore((s) => s.bagsBySlug[slug]);

  const [isCatalogInView, setIsCatalogInView] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    hydrateTenant(tenant);
  }, [tenant, hydrateTenant]);

  const anyOverlayOpen = isSearchOpen || isBagOpen || isMenuOpen;

  useEffect(() => {
    if (!anyOverlayOpen) return;
    return lockBodyScroll();
  }, [anyOverlayOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAllOverlays();
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeAllOverlays]);

  useEffect(() => {
    const handleResize = () => {
      if (window.matchMedia('(min-width: 1024px)').matches) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const bagCount = (bagItems ?? []).reduce((sum, item) => sum + item.quantity, 0);
  const isCatalogRoute = pathname === `/${slug}`;
  const isAboutRoute = pathname === `/${slug}/about`;
  const activeFilters = parseFiltersFromSearchParams(new URLSearchParams(searchParams.toString()));
  const activeGender = isCatalogRoute ? activeFilters.gender : '';
  const activeCategory = isCatalogRoute ? activeFilters.category : '';
  const hasNavigationContext = isCatalogRoute && hasStoreNavigationContext(activeFilters);

  useEffect(() => {
    if (!isCatalogRoute || hasNavigationContext) {
      setIsCatalogInView(true);
      return;
    }

    const updateVisibility = () => {
      const trigger = document.getElementById('store-catalog-trigger');
      if (!trigger) {
        setIsCatalogInView(false);
        return;
      }
      setIsCatalogInView(trigger.getBoundingClientRect().top <= 80);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility);

    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, [isCatalogRoute, hasNavigationContext]);

  const showCenterMenu = !isCatalogRoute || hasNavigationContext || isCatalogInView;
  const showAboutLink = !showCenterMenu;
  const mobileDepartmentLinks = DEPARTMENT_TABS.map((dept) => ({
    label: dept.label,
    value: dept.value,
    href: dept.value ? `/${slug}?gender=${dept.value}` : `/${slug}#store-catalog`,
  }));

  return (
    <>
      <header
        aria-label={`Navegación de ${businessName}`}
        className="sticky top-0 z-50 h-13 w-full border-b border-primary/10 bg-background/92 px-4 backdrop-blur-xl sm:px-6"
      >
        <div className="mx-auto grid h-full w-full max-w-6xl grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center justify-self-start">
            <Link
              href={`/${slug}`}
              onClick={() => {
                closeAllOverlays();
                setIsMenuOpen(false);
              }}
              className="max-w-52 truncate text-lg font-medium leading-[0.92] tracking-tight text-primary transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:max-w-xs"
            >
              {businessName}
            </Link>
          </div>

          <div className="relative hidden items-center justify-center lg:flex">
            <Link
              href={`/${slug}/about`}
              aria-hidden={!showAboutLink}
              inert={!showAboutLink}
              className={`absolute rounded-full px-3 py-2 text-sm font-medium leading-[0.92] tracking-tight text-primary/70 transition-[opacity,transform,color,background-color] duration-500 ease-out hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                showAboutLink
                  ? 'translate-y-0 opacity-100'
                  : 'pointer-events-none -translate-y-1 opacity-0'
              }`}
            >
              Nosotros
            </Link>

            <nav
              aria-label="Navegación de catálogo"
              aria-hidden={!showCenterMenu}
              inert={!showCenterMenu}
              className={`flex items-center justify-center gap-1 transition-[opacity,transform] duration-500 ease-out ${
                showCenterMenu
                  ? 'translate-y-0 opacity-100'
                  : 'pointer-events-none translate-y-1 opacity-0'
              }`}
            >
              {DEPARTMENT_TABS.map((dept) => {
                const isActive = isCatalogRoute && activeGender === dept.value && !activeCategory;
                const href = dept.value
                  ? `/${slug}?gender=${dept.value}`
                  : `/${slug}#store-catalog`;

                return (
                  <Link
                    key={dept.label}
                    href={href}
                    className={`rounded-full px-3 py-2 text-sm font-medium leading-[0.92] tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isActive
                        ? 'bg-primary/8 text-primary'
                        : 'text-primary/70 hover:bg-primary/5 hover:text-primary'
                    }`}
                  >
                    {dept.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center justify-self-end gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                setSearchOpen(!isSearchOpen);
              }}
              aria-expanded={isSearchOpen}
              aria-label="Buscar prendas"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
                isSearchOpen
                  ? 'bg-primary text-background'
                  : 'text-primary/75 hover:bg-primary/5 hover:text-primary'
              }`}
            >
              <MagnifyingGlassIcon size={20} weight="regular" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                setBagOpen(true);
              }}
              aria-label={`Abrir bolsa de selección (${bagCount} prendas)`}
              className="relative inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full px-2 text-primary/75 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
            >
              <ShoppingBagIcon size={20} weight="regular" aria-hidden="true" />
              {bagCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-editorial-blue px-1.5 text-[11px] font-semibold leading-none text-white">
                  {bagCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                closeAllOverlays();
                setIsMenuOpen((open) => !open);
              }}
              aria-expanded={isMenuOpen}
              aria-controls="store-mobile-menu"
              aria-haspopup="dialog"
              aria-label={isMenuOpen ? 'Cerrar menú de departamentos' : 'Abrir menú de departamentos'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-primary/75 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:hidden cursor-pointer"
            >
              {isMenuOpen ? (
                <XIcon size={22} weight="regular" aria-hidden="true" />
              ) : (
                <ListIcon size={22} weight="regular" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <StoreMobileMenu
        links={mobileDepartmentLinks}
        aboutHref={`/${slug}/about`}
        isAboutRoute={isAboutRoute}
        activeValue={activeGender}
        isCatalogRoute={isCatalogRoute}
        hasActiveCategory={Boolean(activeCategory)}
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />
      <StoreSearchCurtain slug={slug} />
      <StoreBagDrawer slug={slug} businessName={businessName} whatsApp={whatsApp} />
    </>
  );
}
