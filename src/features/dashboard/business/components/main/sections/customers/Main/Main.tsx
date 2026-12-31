'use client';

import { useEffect, useRef, useState } from 'react';
import {
  MagnifyingGlassIcon,
  SpinnerGapIcon,
  XIcon,
} from '@phosphor-icons/react';
import { Customer, CustomerHistoryData } from '@/features/dashboard/business/api/customers.api';
import type { ToastType } from '@/shared/hooks/useToast';
import { CustomerFilterType } from '@/features/dashboard/business/hooks/useCustomers';

import CustomerCard from '@/features/dashboard/business/components/main/sections/customers/Main/ui/CustomerCard';
import CustomerCardSkeleton from '@/features/dashboard/business/components/main/sections/customers/Main/ui/CustomerCardSkeleton';
import CustomerForm from '@/features/dashboard/business/components/main/sections/customers/Main/ui/CustomerForm';
import PaymentModal from '@/features/dashboard/business/components/main/sections/customers/Main/ui/PaymentModal';
import CustomerHistoryDrawer from '@/features/dashboard/business/components/main/sections/customers/Main/ui/CustomerHistoryDrawer';
import Button from '@/shared/components/Button';

type ToastHandler = (type: ToastType, message: string, description?: string) => void;
type ActiveView = 'grid' | 'create-customer' | 'edit-customer' | 'history';

interface CustomersMainProps {
  showToast: ToastHandler;
  onNewCustomerRef?: React.MutableRefObject<(() => void) | null>;
  filteredCustomers: Customer[];
  customers: Customer[];
  isLoading: boolean;
  isLoadingMore?: boolean;
  hasMore?: boolean;
  isSaving: boolean;
  error?: string | null;
  historyError?: string | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filterType: CustomerFilterType;
  setFilterType: (f: CustomerFilterType) => void;
  totalWithDebt: number;
  totalPaid: number;
  onRetry?: () => void;
  onLoadMore?: () => void;
  saveCustomer: (data: any, customerId?: string) => Promise<any>;
  registerPayment: (customerId: string, data: any) => Promise<any>;
  deleteCustomer: (customerId: string) => Promise<any>;
  getCustomerHistory: (customerId: string) => Promise<CustomerHistoryData | null>;
  isSidebarOpen: boolean;
  onFullWidthChange?: (isFullWidth: boolean) => void;
  businessName?: string;
  canManageCustomers?: boolean;
}

export default function CustomersMain({
  showToast,
  onNewCustomerRef,
  filteredCustomers,
  customers,
  isLoading,
  isLoadingMore = false,
  hasMore = false,
  isSaving,
  error = null,
  historyError = null,
  searchQuery,
  setSearchQuery,
  filterType,
  onRetry,
  onLoadMore,
  saveCustomer,
  registerPayment,
  deleteCustomer,
  getCustomerHistory,
  isSidebarOpen,
  onFullWidthChange,
  businessName,
  canManageCustomers = true,
}: CustomersMainProps) {
  const [activeView, setActiveView] = useState<ActiveView>('grid');
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedPaymentCustomer, setSelectedPaymentCustomer] = useState<Customer | null>(null);
  const [selectedHistoryCustomer, setSelectedHistoryCustomer] = useState<Customer | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (activeView !== 'grid' || !hasMore || !onLoadMore) return;
    const target = loadMoreRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: '300px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [activeView, hasMore, onLoadMore, filteredCustomers.length]);

  useEffect(() => {
    onFullWidthChange?.(activeView !== 'grid');
  }, [activeView, onFullWidthChange]);

  useEffect(() => {
    if (onNewCustomerRef) {
      onNewCustomerRef.current = canManageCustomers
        ? () => {
            setEditingCustomer(null);
            setActiveView('create-customer');
          }
        : null;
    }
  }, [onNewCustomerRef, canManageCustomers]);

  const handleSaveCustomer = async (formData: any, customerId?: string) => {
    const res = await saveCustomer(formData, customerId);
    if (res.success) {
      showToast(
        'success',
        customerId ? 'Cliente actualizado' : 'Cliente registrado',
        'Los datos del cliente se guardaron correctamente.'
      );
      setActiveView('grid');
      setEditingCustomer(null);
    } else {
      showToast('error', 'Error al guardar cliente', res.error);
    }
    return res;
  };

  const handleConfirmPayment = async (data: any) => {
    if (!selectedPaymentCustomer) return { success: false, error: 'No hay cliente seleccionado' };
    const res = await registerPayment(selectedPaymentCustomer.customerId, data);
    if (!res.success) {
      showToast('error', 'Error en el abono', res.error);
    }
    return res;
  };

  const handleDeleteCustomer = async (customerId: string) => {
    const cust = customers.find((c) => c.customerId === customerId);
    if (!cust) return;
    if (confirm(`¿Estás seguro de que deseas eliminar al cliente "${cust.name}"?`)) {
      const res = await deleteCustomer(customerId);
      if (res.success) {
        showToast('success', 'Cliente eliminado', 'El cliente fue removido de tu lista.');
      } else {
        showToast('error', 'Error al eliminar', res.error);
      }
    }
  };

  return (
    <main className="w-full space-y-6">
      {canManageCustomers && (activeView === 'create-customer' || activeView === 'edit-customer') && (
        <CustomerForm
          editingCustomer={editingCustomer}
          onCancel={() => {
            setActiveView('grid');
            setEditingCustomer(null);
          }}
          onSave={handleSaveCustomer}
          isSaving={isSaving}
        />
      )}

      {activeView === 'history' && selectedHistoryCustomer && (
        <CustomerHistoryDrawer
          isOpen
          customer={
            customers.find((c) => c.customerId === selectedHistoryCustomer.customerId) ??
            selectedHistoryCustomer
          }
          historyError={historyError}
          onClose={() => {
            setSelectedHistoryCustomer(null);
            setActiveView('grid');
          }}
          onFetchHistory={getCustomerHistory}
          onOpenPayment={(cust) => setSelectedPaymentCustomer(cust)}
        />
      )}

      {activeView === 'grid' && (
        <section className="space-y-6 animate-in fade-in duration-500">
          <div className="border-b border-primary/10 pb-3 transition-colors focus-within:border-primary/30">
            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="relative flex items-center"
            >
              <MagnifyingGlassIcon
                size={22}
                weight="regular"
                aria-hidden="true"
                className="pointer-events-none shrink-0 text-foreground/60"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar clientes"
                aria-label="Buscar clientes"
                className="w-full bg-transparent py-1.5 pl-3.5 pr-10 text-xl font-medium leading-tight tracking-tight text-primary placeholder:text-foreground/50 focus:outline-none sm:text-2xl [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Limpiar búsqueda"
                  title="Limpiar búsqueda"
                  className="absolute right-0 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-foreground/60 transition-colors hover:bg-primary/6 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <XIcon size={18} weight="regular" aria-hidden="true" />
                </button>
              )}
            </form>
          </div>

          {error && (
            <article
              aria-label="Error al cargar clientes"
              className="mx-auto flex min-h-[48svh] w-full max-w-3xl flex-col items-center justify-center px-6 py-20 text-center sm:px-8"
            >
              <header className="space-y-4 sm:space-y-5">
                <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] font-medium leading-[1.04] tracking-tight text-primary">
                  No pudimos cargar los clientes.
                </h2>
                <p className="mx-auto max-w-lg text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
                  {error}
                </p>
              </header>

              {onRetry && (
                <div className="mt-8 sm:mt-10">
                  <Button variant="dark" shape="pill" size="lg" onClick={onRetry}>
                    Reintentar
                  </Button>
                </div>
              )}
            </article>
          )}

          {!error && isLoading && customers.length === 0 ? (
            <div
              role="status"
              aria-busy="true"
              aria-label="Cargando clientes"
              className={`grid grid-cols-1 gap-4 @2xl:grid-cols-2 ${isSidebarOpen ? '' : '@4xl:grid-cols-3'}`}
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <CustomerCardSkeleton key={index} />
              ))}
            </div>
          ) : !error && filteredCustomers.length === 0 ? (
            <article
              aria-label="Lista de clientes vacía"
              className="mx-auto flex min-h-[48svh] w-full max-w-3xl flex-col items-center justify-center px-6 py-20 text-center sm:px-8"
            >
              <header className="space-y-4 sm:space-y-5">
                <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] font-medium leading-[1.04] tracking-tight text-primary">
                  {searchQuery
                    ? 'Sin resultados.'
                    : filterType === 'with-debt'
                      ? 'Todo al día.'
                      : 'Lista de clientes vacía.'}
                </h2>
                <p className="mx-auto max-w-lg text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
                  {searchQuery
                    ? `Ningún cliente coincide con “${searchQuery.trim()}”.`
                    : filterType === 'with-debt'
                      ? 'No tienes clientes con saldo pendiente en este momento.'
                      : 'Registra clientes frecuentes para llevar el control de sus compras y fiados.'}
                </p>
              </header>

              {canManageCustomers && !searchQuery && (
                <div className="mt-8 sm:mt-10">
                  <Button
                    type="button"
                    variant="dark"
                    shape="pill"
                    size="lg"
                    onClick={() => setActiveView('create-customer')}
                  >
                    Registrar primer cliente
                  </Button>
                </div>
              )}
            </article>
          ) : !error ? (
            <>
              <div
                className={`grid grid-cols-1 gap-4 @2xl:grid-cols-2 ${isSidebarOpen ? '' : '@4xl:grid-cols-3'}`}
              >
                {filteredCustomers.map((customer) => (
                  <CustomerCard
                    key={customer.customerId}
                    customer={customer}
                    businessName={businessName}
                    canEdit={canManageCustomers}
                    canDelete={canManageCustomers}
                    onOpenPayment={(cust) => setSelectedPaymentCustomer(cust)}
                    onOpenHistory={(cust) => {
                      setSelectedHistoryCustomer(cust);
                      setActiveView('history');
                    }}
                    onEdit={
                      canManageCustomers
                        ? (cust) => {
                            setEditingCustomer(cust);
                            setActiveView('edit-customer');
                          }
                        : undefined
                    }
                    onDelete={canManageCustomers ? handleDeleteCustomer : undefined}
                  />
                ))}
              </div>

              {hasMore && (
                <div
                  ref={loadMoreRef}
                  className="flex items-center justify-center gap-2 py-6 text-sm font-medium text-primary/55"
                >
                  {isLoadingMore && (
                    <>
                      <SpinnerGapIcon size={18} className="animate-spin" aria-hidden="true" />
                      <span>Cargando más clientes...</span>
                    </>
                  )}
                </div>
              )}
            </>
          ) : null}
        </section>
      )}

      <PaymentModal
        isOpen={!!selectedPaymentCustomer}
        customer={selectedPaymentCustomer}
        businessName={businessName}
        onClose={() => setSelectedPaymentCustomer(null)}
        onConfirmPayment={handleConfirmPayment}
        isSaving={isSaving}
      />
    </main>
  );
}
