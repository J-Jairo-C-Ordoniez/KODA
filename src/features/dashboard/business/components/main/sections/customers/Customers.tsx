'use client';

import { useRef, useState } from 'react';
import { SidebarIcon } from '@phosphor-icons/react';
import Sidebar from '@/features/dashboard/business/components/main/sections/customers/Sidebar/Sidebar';
import CustomersMain from '@/features/dashboard/business/components/main/sections/customers/Main/Main';
import Toaster from '@/shared/components/Toaster';
import useToast from '@/shared/hooks/useToast';
import useCustomers from '@/features/dashboard/business/hooks/useCustomers';

interface CustomersProps {
  businessName?: string;
}

export default function Customers({ businessName }: CustomersProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isFullWidthView, setIsFullWidthView] = useState(false);
  const { toasts, showToast, removeToast } = useToast();
  const newCustomerRef = useRef<(() => void) | null>(null);

  const {
    customers,
    filteredCustomers,
    isLoading,
    isLoadingMore,
    hasMore,
    isSaving,
    error,
    historyError,
    searchQuery,
    setSearchQuery,
    filterType,
    setFilterType,
    totalWithDebt,
    totalPaid,
    totalDebtSum,
    loadCustomers,
    loadMoreCustomers,
    saveCustomer,
    registerPayment,
    deleteCustomer,
    getCustomerHistory,
  } = useCustomers();

  const handleNewCustomer = () => {
    if (newCustomerRef.current) {
      newCustomerRef.current();
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    }
  };

  // Soporte para gesto táctil (swipe desde la derecha para abrir/cerrar)
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isFullWidthView) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (isFullWidthView) return;
    if (touchStartX.current === null || touchStartY.current === null) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = Math.abs(touchStartY.current - e.changedTouches[0].clientY);

    if (diffY < 60) {
      if (diffX > 50 && !isSidebarOpen) {
        setIsSidebarOpen(true);
      } else if (diffX < -50 && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex min-h-screen w-full bg-background"
    >
      <Toaster toasts={toasts} removeToast={removeToast} />

      {/* Main content (Center) */}
      <div className="custom-scrollbar relative min-w-0 flex-1 px-4 py-8 pt-20 sm:px-6 md:pt-8 lg:px-8 2xl:px-[8vw]">
        <div className="@container w-full">
          <CustomersMain
            showToast={showToast}
            onNewCustomerRef={newCustomerRef}
            customers={customers}
            filteredCustomers={filteredCustomers}
            isLoading={isLoading}
            isLoadingMore={isLoadingMore}
            hasMore={hasMore}
            isSaving={isSaving}
            error={error}
            historyError={historyError}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filterType={filterType}
            setFilterType={setFilterType}
            totalWithDebt={totalWithDebt}
            totalPaid={totalPaid}
            onRetry={loadCustomers}
            onLoadMore={loadMoreCustomers}
            saveCustomer={saveCustomer}
            registerPayment={registerPayment}
            deleteCustomer={deleteCustomer}
            getCustomerHistory={getCustomerHistory}
            isSidebarOpen={isSidebarOpen && !isFullWidthView}
            onFullWidthChange={setIsFullWidthView}
            businessName={businessName}
          />
        </div>
      </div>

      {!isFullWidthView && (
        <>
          {/* Sidebar toggle button (Right) */}
          <button
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-expanded={isSidebarOpen}
            className="fixed right-4 top-6 z-110 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-background/90 text-primary/75 backdrop-blur-sm transition-colors duration-200 hover:bg-primary/5 hover:text-primary active:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:bg-transparent md:backdrop-blur-none lg:right-6"
            title={isSidebarOpen ? 'Ocultar menú lateral' : 'Mostrar menú lateral'}
            aria-label="Alternar menú lateral"
          >
            <SidebarIcon
              size={22}
              weight="regular"
              className={`transition-transform duration-200 ${isSidebarOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {/* Mobile overlay */}
          {isSidebarOpen && (
            <div
              className="fixed inset-0 z-40 bg-black/10 backdrop-blur-[1px] transition-opacity md:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          {/* Sidebar panel (Right) */}
          <div
            className={`shrink-0 border-l border-primary/10 bg-background transition-all duration-300
              fixed inset-y-0 right-0 z-50 w-65
              ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
              md:sticky md:top-0 md:h-screen md:translate-x-0
              ${isSidebarOpen ? 'md:w-80 md:opacity-100' : 'md:w-0 md:overflow-hidden md:border-l-0 md:opacity-0'}
            `}
          >
            <Sidebar
              onCloseMobile={() => setIsSidebarOpen(false)}
              filterType={filterType}
              onFilterChange={setFilterType}
              onNewCustomer={handleNewCustomer}
              totalWithDebt={totalWithDebt}
              totalPaid={totalPaid}
              totalDebtSum={totalDebtSum}
            />
          </div>
        </>
      )}
    </div>
  );
}
