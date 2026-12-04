'use client';

import { useState, useRef, useCallback } from 'react';
import {
  LayoutIcon,
  WalletIcon,
  PackageIcon,
  SidebarSimpleIcon,
} from '@phosphor-icons/react';

import Sidebar, {
  MobileSummaryDrawer,
} from '@/features/dashboard/business/components/main/sections/summary/Sidebar/Sidebar';
import SummaryMain from '@/features/dashboard/business/components/main/sections/summary/Main/Main';
import useSidebarStats from '@/features/dashboard/business/hooks/useSidebarStats';

export default function SummaryPage() {
  const [activeTab, setActiveTab] = useState('view-general');
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const { data, refresh: refreshSidebar } = useSidebarStats();

  // Soporte para gesto táctil en móvil (swipe desde la derecha para abrir/cerrar cuaderno)
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
      touchStartX.current = null;
      touchStartY.current = null;
      return;
    }

    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = Math.abs(touchStartY.current - e.changedTouches[0].clientY);

    if (diffY < 60) {
      if (diffX > 50 && !isMobileDrawerOpen) {
        setIsMobileDrawerOpen(true);
      } else if (diffX < -50 && isMobileDrawerOpen) {
        setIsMobileDrawerOpen(false);
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setIsMobileDrawerOpen(false);
  };

  const handleCloseMobileDrawer = useCallback(() => {
    setIsMobileDrawerOpen(false);
  }, []);

  const sections = [
    {
      id: 'general',
      items: [
        {
          id: 'view-general',
          label: 'General',
          icon: LayoutIcon,
          count: data?.salesToday?.totalOrders ?? 0,
          isActive: activeTab === 'view-general',
          onClick: () => handleSelectTab('view-general'),
        },
      ],
    },
    {
      id: 'control',
      title: 'Control',
      items: [
        {
          id: 'finances',
          label: 'Finanzas',
          icon: WalletIcon,
          count: data?.debtCustomers?.totalCustomersWithDebt ?? 0,
          isActive: activeTab === 'finances',
          onClick: () => handleSelectTab('finances'),
        },
        {
          id: 'inventory',
          label: 'Inventario',
          icon: PackageIcon,
          count: data?.lowStockItems?.totalLowStockItems ?? 0,
          isActive: activeTab === 'inventory',
          onClick: () => handleSelectTab('inventory'),
        },
      ],
    },
  ];

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && !window.matchMedia('(min-width: 768px)').matches) {
      setIsMobileDrawerOpen((prev) => !prev);
    } else {
      setIsDesktopSidebarOpen((prev) => !prev);
    }
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="flex w-full bg-background relative min-h-screen lg:min-h-full"
    >
      <div className="flex-1 min-w-0 px-[8vw] py-8 pt-20 md:pt-8 custom-scrollbar transition-all duration-300">
        <div className="w-full space-y-6">
          <SummaryMain activeTab={activeTab} onRefreshSidebar={refreshSidebar} />
        </div>
      </div>

      {/* Botón alternar menú secundario (Desktop & Móvil) */}
      <button
        type="button"
        onClick={handleToggleSidebar}
        className="fixed top-4 right-4 md:top-6 lg:top-24 lg:right-6 z-[110] pointer-events-auto flex h-10 w-10 items-center justify-center rounded-xl border border-transparent bg-background text-primary shadow-sm transition-all duration-200 hover:border-primary/10 hover:bg-primary/5 hover:shadow-sm active:scale-95 cursor-pointer md:bg-transparent md:shadow-none"
        title={isDesktopSidebarOpen ? 'Ocultar menú lateral' : 'Mostrar menú lateral'}
        aria-label="Alternar menú de resumen"
      >
        <SidebarSimpleIcon
          size={24}
          weight="regular"
          className={isDesktopSidebarOpen ? 'md:rotate-180' : ''}
        />
      </button>

      {/* Menú lateral Desktop (mismo ancho w-80 que el menú principal) */}
      <div
        className={`hidden md:block shrink-0 transition-all duration-300 bg-background sticky top-0 h-screen lg:h-[calc(100vh-5rem)] ${
          isDesktopSidebarOpen
            ? 'w-80 opacity-100'
            : 'w-0 opacity-0 overflow-hidden'
        }`}
      >
        <Sidebar mainTitle="Resumen" sections={sections} />
      </div>

      {/* Drawer móvil estilo Cuaderno Digital (w-full max-w-lg) */}
      <MobileSummaryDrawer
        isOpen={isMobileDrawerOpen}
        onClose={handleCloseMobileDrawer}
        mainTitle="Resumen"
        sections={sections}
      />
    </div>
  );
}
