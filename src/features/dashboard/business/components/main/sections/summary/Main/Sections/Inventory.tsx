'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  WarningCircleIcon,
  ChartLineIcon,
  ClockIcon,
  PackageIcon,
  StarIcon,
  TagIcon,
  ArrowClockwiseIcon,
  ArrowRightIcon,
} from '@phosphor-icons/react';
import useTabStats from '@/features/dashboard/business/hooks/useTabStats';
import { formatCurrency } from '@/lib/formatters';
import {
  InventoryPeriod,
  InventoryStats,
} from '@/features/dashboard/business/api/dashboard.api';

import Loader from '@/shared/components/Loader';
import Error from '@/shared/components/Error';
import KPIs from '@/features/dashboard/business/components/main/sections/summary/Main/ui/KPIs';
import {
  InventoryListCard,
  InventoryListItem,
} from '@/features/dashboard/business/components/main/sections/summary/Main/ui/InventoryListCard';

interface InventoryProps {
  activeTab: string;
  onRefreshSidebar?: () => void;
}

const PERIOD_OPTIONS: Array<{ value: InventoryPeriod; label: string }> = [
  { value: 'last_30_days', label: 'Últimos 30 días' },
  { value: 'current_month', label: 'Este mes' },
  { value: 'previous_month', label: 'Mes pasado' },
  { value: 'all_time', label: 'Todo el historial' },
];

export default function Inventory({ activeTab, onRefreshSidebar }: InventoryProps) {
  const [period, setPeriod] = useState<InventoryPeriod>('last_30_days');
  const { data, isLoading, isRefreshing, error, refresh } = useTabStats<InventoryStats>(activeTab, {
    inventoryPeriod: period,
  });

  const handleRefresh = () => {
    void refresh();
    onRefreshSidebar?.();
  };

  const topCategoriesItems: InventoryListItem[] = data
    ? data.topCategories.map((cat) => ({
        id: cat.categoryId,
        title: cat.name,
        subtitle: `Total vendido: ${formatCurrency(cat.totalRevenue)}`,
        badgeText: `${cat.totalSold} ${cat.totalSold === 1 ? 'prenda' : 'prendas'}`,
        badgeStyles: 'text-green-600 font-medium text-sm',
      }))
    : [];

  const topSalesItems: InventoryListItem[] = data
    ? data.topSales.map((item) => ({
        id: item.variantId,
        title: `${item.productName} · ${item.size} · ${item.color}`,
        subtitle: `En stock: ${item.stock} uds. · ${formatCurrency(item.totalRevenue)}`,
        badgeText: `${item.totalSold} vendidas`,
        badgeStyles: 'text-green-600 font-medium text-sm',
      }))
    : [];

  const restockItems: InventoryListItem[] = data
    ? data.outOfStockItems.map((item) => ({
        id: item.variantId,
        title: `${item.productName} · ${item.size} · ${item.color}`,
        subtitle: `SKU: ${item.sku}`,
        badgeText: item.stock === 0 ? 'Agotado' : `Queda${item.stock === 1 ? '' : 'n'} ${item.stock}`,
        badgeStyles:
          item.stock === 0
            ? 'text-red-600 font-medium text-sm'
            : 'text-amber-600 font-medium text-sm',
      }))
    : [];

  const slowMovingItems: InventoryListItem[] = data
    ? data.stagnantItems.map((item) => {
        const restockHint =
          typeof item.daysSinceStockUpdate === 'number' && item.daysSinceStockUpdate < 7
            ? ' · Stock editado recientemente'
            : '';
        return {
          id: item.variantId,
          title: `${item.productName} · ${item.size} · ${item.color}`,
          subtitle: `${item.stock} uds. · ${formatCurrency(item.immobilizedCapital)} quieto${restockHint}`,
          badgeText: `${item.daysWithoutSale} días sin salir`,
          badgeStyles: 'text-amber-600 font-medium text-sm',
        };
      })
    : [];

  return (
    <section className="space-y-5 animate-in fade-in duration-500">
      <header className="flex flex-col gap-3 @3xl:flex-row @3xl:items-end @3xl:justify-between">
        <div>
          <h2 className="text-2xl tracking-tight leading-tight font-bold">
            Rendimiento de Inventario
          </h2>
          <p className="text-base sm:text-lg md:text-xl font-normal leading-relaxed text-foreground/75">
            Lo más vendido, lo que toca reponer y lo que lleva quieto.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="inline-flex rounded-full border border-primary/10 bg-primary/[0.03] p-1"
            role="group"
            aria-label="Seleccionar período de rotación"
          >
            {PERIOD_OPTIONS.map((option) => {
              const active = period === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPeriod(option.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary text-background'
                      : 'text-primary/70 hover:text-primary'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-background/80 px-3.5 py-2 text-sm font-medium text-primary/80 hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
            title="Actualizar datos"
          >
            <ArrowClockwiseIcon
              size={16}
              weight="bold"
              className={isRefreshing ? 'animate-spin' : ''}
              aria-hidden="true"
            />
            <span>{isRefreshing ? 'Actualizando...' : 'Actualizar'}</span>
          </button>
        </div>
      </header>

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <>
          <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-4">
            <KPIs
              title="Prendas listas"
              value={data.metrics.totalPhysicalItems}
              icon={PackageIcon}
              badge={{ text: `${data.metrics.activeVariantsCount} referencias` }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/50">
                  Unidades físicas para vender.
                </p>
              }
            />

            <KPIs
              title="Capital en bodega"
              value={formatCurrency(data.metrics.totalInvestedCapital)}
              icon={ChartLineIcon}
              iconClassName="text-green-600"
              badge={{ text: 'A costo', className: 'text-green-600' }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/50">
                  Invertido en tu inventario actual.
                </p>
              }
            />

            <KPIs
              title="Por reponer"
              value={data.metrics.criticalStockItems}
              icon={WarningCircleIcon}
              iconClassName={
                data.metrics.zeroStockCount > 0
                  ? 'text-red-600'
                  : data.metrics.criticalStockItems > 0
                    ? 'text-amber-600'
                    : 'text-green-600'
              }
              valueClassName={
                data.metrics.zeroStockCount > 0
                  ? 'text-red-600'
                  : data.metrics.criticalStockItems > 0
                    ? 'text-amber-600'
                    : 'text-primary'
              }
              badge={
                data.metrics.criticalStockItems > 0
                  ? {
                      text: `${data.metrics.zeroStockCount} agotadas · ${data.metrics.lowStockCount} bajas`,
                      className:
                        data.metrics.zeroStockCount > 0 ? 'text-red-600' : 'text-amber-600',
                    }
                  : { text: 'Stock saludable', className: 'text-green-600' }
              }
              footer={
                <Link
                  href="/dashboard/business/products"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
                >
                  <span>Ir a Productos</span>
                  <ArrowRightIcon size={13} weight="bold" aria-hidden="true" />
                </Link>
              }
            />
          </div>

          <div className="grid grid-cols-1 @3xl:grid-cols-2 gap-4">
            <InventoryListCard
              title={`Categorías que más venden (${data.periodLabel})`}
              description="Las líneas que mejor rotan en el período seleccionado"
              icon={<TagIcon size={24} weight="fill" className="text-primary" />}
              items={topCategoriesItems}
              emptyMessage="Aún no hay ventas registradas por categoría en este período."
            />

            <InventoryListCard
              title={`Prendas más vendidas (${data.periodLabel})`}
              description="Referencias favoritas por talla y color en el período seleccionado"
              icon={<StarIcon size={24} weight="fill" className="text-green-600" />}
              items={topSalesItems}
              emptyMessage="Aún no hay suficientes ventas para calcular tu top en este período."
            />

            <InventoryListCard
              title="Urgente por reponer"
              description="Tallas y colores agotados o con 2 o menos unidades"
              icon={<WarningCircleIcon size={24} weight="fill" className="text-red-600" />}
              items={restockItems}
              emptyMessage="¡Todo en orden! No tienes tallas ni colores por debajo del mínimo."
              actionLink={{
                href: '/dashboard/business/products',
                label: 'Ir a reponer en Productos',
              }}
            />

            <InventoryListCard
              title="Prendas sin movimiento (+30 días)"
              description="Mercancía con stock que lleva más de un mes sin venderse"
              icon={<ClockIcon size={24} weight="fill" className="text-amber-600" />}
              items={slowMovingItems}
              emptyMessage="¡Excelente! Todo tu inventario ha tenido movimiento reciente."
            />
          </div>
        </>
      )}
    </section>
  );
}
