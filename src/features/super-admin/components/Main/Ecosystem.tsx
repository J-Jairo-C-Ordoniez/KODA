'use client';

import { useState, useEffect } from 'react';
import {
  CaretDownIcon,
  CheckCircleIcon,
  MagnifyingGlassIcon,
  StorefrontIcon,
  XCircleIcon,
} from '@phosphor-icons/react';
import Loader from '@/shared/components/Loader';
import Button from '@/shared/components/Button';
import KPIs from '@/features/dashboard/business/components/main/sections/summary/Main/ui/KPIs';
import SummarySectionHeader from '@/features/dashboard/business/components/main/sections/summary/Main/ui/SummarySectionHeader';
import Table from '@/features/super-admin/components/Main/ui/Table';
import Toaster from '@/shared/components/Toaster';
import useToast from '@/shared/hooks/useToast';
import { useTenants } from '@/features/super-admin/hooks/useTenants';

export default function Ecosystem() {
  const {
    tenants,
    totalCount,
    activeCount,
    suspendedCount,
    isLoading,
    isSearching,
    error,
    fetchTenants,
    fetchCounts,
    updateStatus,
  } = useTenants();
  const { toasts, showToast, removeToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    void fetchCounts();
  }, [fetchCounts]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchTenants(searchQuery, status);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, status, fetchTenants]);

  const handleStatusChange = async (tenantId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    const res = await updateStatus(tenantId, newStatus);
    if (res.success) {
      showToast(
        'success',
        newStatus === 'active' ? 'Negocio activado.' : 'Negocio suspendido.'
      );
    } else {
      showToast('error', 'No se pudo actualizar el estado.', res.error);
    }
  };

  return (
    <main className="@container min-h-screen w-full space-y-6 bg-background px-4 py-8 pt-20 sm:px-6 md:pt-8 lg:px-8 2xl:px-[8vw]">
      <Toaster toasts={toasts} removeToast={removeToast} />

      <section className="space-y-5 animate-in fade-in duration-500">
        <SummarySectionHeader
          title="Ecosistema"
          highlight="Koda."
        />

        {isLoading && (
          <div className="flex min-h-[50svh] w-full items-center justify-center py-20">
            <Loader />
          </div>
        )}

        {!isLoading && error && (
          <article
            aria-label="Error al cargar ecosistema"
            className="mx-auto flex min-h-[48svh] w-full max-w-3xl flex-col items-center justify-center px-6 py-20 text-center sm:px-8"
          >
            <header className="space-y-4 sm:space-y-5">
              <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] font-medium leading-[1.04] tracking-tight text-primary">
                No pudimos cargar el ecosistema.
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
                onClick={() => {
                  void fetchCounts();
                  void fetchTenants(searchQuery, status);
                }}
              >
                Reintentar
              </Button>
            </div>
          </article>
        )}

        {!isLoading && !error && (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <KPIs
                title="Total negocios"
                value={`${totalCount}`.padStart(2, '0')}
                icon={StorefrontIcon}
                accentColorClassName="text-editorial-blue"
                footer={<p>Comercios registrados en la plataforma.</p>}
              />
              <KPIs
                title="Activos"
                value={`${activeCount}`.padStart(2, '0')}
                icon={CheckCircleIcon}
                accentColorClassName="text-emerald-600"
                footer={<p>Operando con acceso habilitado.</p>}
              />
              <KPIs
                title="Suspendidos"
                value={`${suspendedCount}`.padStart(2, '0')}
                icon={XCircleIcon}
                accentColorClassName={suspendedCount > 0 ? 'text-red-600' : 'text-foreground/55'}
                footer={<p>Acceso pausado temporalmente.</p>}
              />
            </div>

            <div className="rounded-3xl border border-primary/[0.06] bg-background p-5 shadow-[0_14px_38px_rgba(9,9,11,0.06)] sm:p-7">
              <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-primary sm:text-xl">
                    Negocios registrados
                  </h3>
                  <p className="mt-0.5 text-sm text-foreground/55">
                    Administra el estado de acceso de cada comercio.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <div className="flex items-center gap-2.5 rounded-full border border-primary/15 bg-background px-4 py-2.5 transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20 sm:w-64">
                    <MagnifyingGlassIcon
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 text-foreground/45"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar negocio..."
                      aria-label="Buscar negocio"
                      className="w-full min-w-0 bg-transparent text-sm font-normal text-primary placeholder:text-foreground/45 outline-none [&::-webkit-search-cancel-button]:hidden"
                    />
                  </div>

                  <div className="relative">
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      aria-label="Filtrar por estado"
                      className="w-full appearance-none rounded-full border border-primary/15 bg-background py-2.5 pl-4 pr-10 text-sm font-medium text-primary outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20 sm:w-44"
                    >
                      <option value="">Todos</option>
                      <option value="active">Activos</option>
                      <option value="noVerify">Pendientes</option>
                      <option value="suspended">Suspendidos</option>
                    </select>
                    <CaretDownIcon
                      size={15}
                      weight="bold"
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/50"
                    />
                  </div>
                </div>
              </header>

              <Table
                columns={[
                  { accessorKey: 'slug', header: 'Slug' },
                  { accessorKey: 'businessName', header: 'Negocio' },
                  { accessorKey: 'plan', header: 'Plan' },
                  { accessorKey: 'status', header: 'Estado' },
                  { accessorKey: 'registeredAt', header: 'Registro' },
                  { accessorKey: 'actions', header: 'Acciones' },
                ]}
                data={tenants}
                isSearching={isSearching}
                onStatusChange={handleStatusChange}
              />
            </div>
          </>
        )}
      </section>
    </main>
  );
}
